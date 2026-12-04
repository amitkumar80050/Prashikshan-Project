const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const { uploadBuffer } = require('../../utils/cloudinary');

const EDITABLE_SELF_FIELDS = ['firstName', 'lastName', 'phone', 'bio'];

function canManage(actor, targetUser) {
  if (actor.id === String(targetUser._id)) return true; // self
  if (actor.role === 'super_admin') return true;
  if (actor.role === 'college_admin' && String(targetUser.college) === String(actor.college)) return true;
  return false;
}

exports.listUsers = async ({ page = 1, limit = 20, search, role, college, company, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const query = {};

  if (role) query.role = role;
  if (college) query.college = college;
  if (company) query.company = company;
  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [users, total] = await Promise.all([
    User.find(query)
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  return {
    users: users.map((u) => u.toSafeObject()),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
    },
  };
};

exports.getUserById = async (id, actor) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  if (!canManage(actor, user)) throw ApiError.forbidden('You cannot view this user');
  return user.toSafeObject();
};

exports.updateProfile = async (id, updates, actor) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  if (!canManage(actor, user)) throw ApiError.forbidden('You cannot edit this user');

  const isSelf = actor.id === String(user._id);
  const allowedFields = isSelf ? EDITABLE_SELF_FIELDS : [...EDITABLE_SELF_FIELDS, 'isActive'];

  allowedFields.forEach((field) => {
    if (updates[field] === undefined) return;
    if (['firstName', 'lastName', 'phone'].includes(field)) {
      user[field] = updates[field];
    } else if (field === 'bio') {
      user.profile = user.profile || {};
      user.profile.bio = updates.bio;
    } else if (field === 'isActive') {
      user.isActive = updates.isActive;
    }
  });

  await user.save();
  return user.toSafeObject();
};

exports.assignRole = async (id, newRole, actor) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');

  if (actor.role !== 'super_admin' && actor.role !== 'college_admin') {
    throw ApiError.forbidden('You do not have permission to assign roles');
  }
  if (actor.role === 'college_admin') {
    if (String(user.college) !== String(actor.college)) {
      throw ApiError.forbidden('You can only manage users in your own college');
    }
    if (['super_admin', 'college_admin'].includes(newRole)) {
      throw ApiError.forbidden('College admins cannot assign admin-level roles');
    }
  }

  user.role = newRole;
  await user.save();
  return user.toSafeObject();
};

exports.updateSettings = async (userId, updates) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  user.settings = user.settings || {};
  if (updates.theme) user.settings.theme = updates.theme;
  if (updates.language) user.settings.language = updates.language;
  if (updates.notifications) {
    user.settings.notifications = { ...user.settings.notifications, ...updates.notifications };
  }

  await user.save();
  return user.toSafeObject();
};

exports.setActiveStatus = async (id, isActive, actor) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  if (actor.role !== 'super_admin' && actor.role !== 'college_admin') {
    throw ApiError.forbidden('You do not have permission to change account status');
  }

  user.isActive = isActive;
  await user.save();
  return user.toSafeObject();
};

exports.deleteUser = async (id, actor) => {
  if (actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only a super admin can permanently delete a user');
  }
  const user = await User.findByIdAndDelete(id);
  if (!user) throw ApiError.notFound('User not found');
};

exports.uploadAvatar = async (id, file, actor) => {
  const user = await User.findById(id);
  if (!user) throw ApiError.notFound('User not found');
  if (!canManage(actor, user)) throw ApiError.forbidden('You cannot edit this user');
  if (!file) throw ApiError.badRequest('No image file provided');

  const result = await uploadBuffer(file.buffer, { public_id: `user_${user._id}` });

  user.profile = user.profile || {};
  user.profile.avatar = result.secure_url;
  await user.save();

  return user.toSafeObject();
};

exports.changePassword = async (userId, { currentPassword, newPassword }) => {
  if (!newPassword || newPassword.length < 8) {
    throw ApiError.badRequest('New password must be at least 8 characters long');
  }

  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('User not found');

  if (user.password) {
    if (!currentPassword) {
      throw ApiError.badRequest('Current password is required');
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw ApiError.badRequest('Current password is incorrect');
    }
  }

  user.password = newPassword;
  await user.save();

  try {
    const { passwordChangedEmailTemplate, sendEmail } = require('../../utils/email');
    await sendEmail({
      to: user.email,
      subject: 'Your Prashikshan Account Password Has Been Updated',
      html: passwordChangedEmailTemplate(user.firstName),
    });
  } catch (emailErr) {
    // Non-blocking notification
  }

  return { success: true };
};