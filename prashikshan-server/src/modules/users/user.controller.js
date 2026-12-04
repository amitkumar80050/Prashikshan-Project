const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const userService = require('./user.service');

exports.list = catchAsync(async (req, res) => {
  const result = await userService.listUsers(req.query);
  sendSuccess(res, { message: 'Users retrieved', data: result.users, meta: result.pagination });
});

exports.getById = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.id, req.user);
  sendSuccess(res, { data: user });
});

exports.updateProfile = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.params.id, req.body, req.user);
  sendSuccess(res, { message: 'Profile updated', data: user });
});

exports.assignRole = catchAsync(async (req, res) => {
  const user = await userService.assignRole(req.params.id, req.body.role, req.user);
  sendSuccess(res, { message: 'Role updated', data: user });
});

exports.deactivate = catchAsync(async (req, res) => {
  const user = await userService.setActiveStatus(req.params.id, false, req.user);
  sendSuccess(res, { message: 'User deactivated', data: user });
});

exports.reactivate = catchAsync(async (req, res) => {
  const user = await userService.setActiveStatus(req.params.id, true, req.user);
  sendSuccess(res, { message: 'User reactivated', data: user });
});

exports.remove = catchAsync(async (req, res) => {
  await userService.deleteUser(req.params.id, req.user);
  sendSuccess(res, { message: 'User deleted' });
});

exports.uploadAvatar = catchAsync(async (req, res) => {
  const user = await userService.uploadAvatar(req.params.id, req.file, req.user);
  sendSuccess(res, { message: 'Avatar updated', data: user });
});

exports.getMe = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user._id, req.user);
  sendSuccess(res, { data: user });
});

exports.updateMe = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body, req.user);
  sendSuccess(res, { message: 'Profile updated', data: user });
});

exports.uploadMyAvatar = catchAsync(async (req, res) => {
  const user = await userService.uploadAvatar(req.user._id, req.file, req.user);
  sendSuccess(res, { message: 'Avatar updated', data: user });
});

exports.getMySettings = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user._id, req.user);
  sendSuccess(res, { data: user.settings });
});

exports.updateMySettings = catchAsync(async (req, res) => {
  const user = await userService.updateSettings(req.user._id, req.body);
  sendSuccess(res, { message: 'Settings updated', data: user.settings });
});

exports.changePassword = catchAsync(async (req, res) => {
  await userService.changePassword(req.user._id, req.body);
  sendSuccess(res, { message: 'Password updated successfully' });
});