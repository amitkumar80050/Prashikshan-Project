const Chat = require('../../models/Chat');
const Message = require('../../models/Message');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const { emitToUser } = require('../../utils/socketEmitter');
const notificationService = require('../notifications/notification.service');
const { uploadBuffer } = require('../../utils/cloudinary');

exports.isParticipant = async (chatId, userId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId });
  return !!chat;
};

exports.getOrCreateDirectChat = async (userId, otherUserId) => {
  if (String(userId) === String(otherUserId)) throw ApiError.badRequest('Cannot start a chat with yourself');

  const otherUser = await User.findOne({ _id: otherUserId, isActive: true });
  if (!otherUser) throw ApiError.notFound('Target user not found');

  let chat = await Chat.findOne({
    type: 'direct',
    participants: { $all: [userId, otherUserId], $size: 2 },
  });

  if (!chat) {
    chat = await Chat.create({
      type: 'direct',
      participants: [userId, otherUserId],
      createdBy: userId,
    });
  }

  return chat.populate('participants', 'firstName lastName email role profile.avatar');
};

exports.createGroupChat = async (userId, { title, participantIds = [] }) => {
  const cleanParticipants = Array.from(new Set([String(userId), ...participantIds.map(String)]));
  if (cleanParticipants.length < 2) {
    throw ApiError.badRequest('At least 2 participants are required for a group');
  }

  const chat = await Chat.create({
    type: 'group',
    title: title?.trim(),
    participants: cleanParticipants,
    admins: [userId],
    createdBy: userId,
  });

  return chat.populate('participants', 'firstName lastName email role profile.avatar');
};

exports.getOrCreateTeamChat = async (userId, teamId) => {
  const ProjectTeam = require('../../models/ProjectTeam');
  const team = await ProjectTeam.findById(teamId).populate('members.user leader');
  if (!team) throw ApiError.notFound('Project team not found');

  const isMember = (typeof team.isMember === 'function' && team.isMember(userId)) ||
    String(team.leader?._id || team.leader) === String(userId) ||
    team.members.some((m) => String(m.user?._id || m.user) === String(userId));

  if (!isMember) {
    throw ApiError.forbidden('You are not a member of this project team');
  }

  const memberIds = Array.from(
    new Set([
      String(team.leader?._id || team.leader),
      ...team.members.map((m) => String(m.user?._id || m.user)),
    ])
  );

  let chat = await Chat.findOne({ type: 'team', team: teamId });
  if (!chat) {
    chat = await Chat.create({
      type: 'team',
      team: teamId,
      title: `${team.name} (Team)`,
      description: team.description || 'Team Collaboration Channel',
      participants: memberIds,
      admins: [team.leader?._id || team.leader],
      createdBy: userId,
    });
  } else {
    // Sync any new members
    const existing = new Set(chat.participants.map(String));
    const toAdd = memberIds.filter((id) => !existing.has(id));
    if (toAdd.length > 0) {
      chat.participants.push(...toAdd);
      await chat.save();
    }
  }

  return chat.populate('participants', 'firstName lastName email role profile.avatar');
};

exports.listMyChats = async (userId) => {
  const chats = await Chat.find({ participants: userId })
    .populate('participants', 'firstName lastName email role profile.avatar')
    .populate({
      path: 'lastMessage',
      populate: { path: 'sender', select: 'firstName lastName profile.avatar' },
    })
    .sort({ lastActivityAt: -1 });

  const decorated = await Promise.all(
    chats.map(async (chat) => {
      const obj = chat.toObject();
      const unreadCount = await Message.countDocuments({
        chat: chat._id,
        'readBy.user': { $ne: userId },
        sender: { $ne: userId },
        isDeleted: false,
      });
      obj.unreadCount = unreadCount;
      return obj;
    })
  );

  return decorated;
};

exports.getChatById = async (chatId, userId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId })
    .populate('participants', 'firstName lastName email role profile.avatar')
    .populate('admins', 'firstName lastName email profile.avatar');
  if (!chat) throw ApiError.notFound('Chat not found or access denied');
  return chat;
};

exports.sendMessage = async (
  chatId,
  senderId,
  { content, type = 'text', attachmentUrl, attachmentName, attachment, clientMsgId, mentions = [] }
) => {
  const chat = await Chat.findOne({ _id: chatId, participants: senderId });
  if (!chat) throw ApiError.forbidden('You are not a participant in this chat');

  // Duplicate message prevention (idempotency)
  if (clientMsgId) {
    const existing = await Message.findOne({ chat: chatId, clientMsgId });
    if (existing) {
      return existing.populate('sender', 'firstName lastName profile.avatar email');
    }
  }

  const textContent = content ? String(content).trim() : '';
  const finalAttachmentUrl = attachmentUrl || attachment?.url;
  if (!textContent && !finalAttachmentUrl) {
    throw ApiError.badRequest('Message content or attachment is required');
  }

  let finalType = type;
  if (finalAttachmentUrl && finalType === 'text') {
    finalType = /\.(jpeg|jpg|png|webp|gif)$/i.test(finalAttachmentUrl) ? 'image' : 'file';
  }

  const message = await Message.create({
    chat: chatId,
    sender: senderId,
    content: textContent,
    type: finalType,
    attachmentUrl: finalAttachmentUrl,
    attachment: attachment || (finalAttachmentUrl ? { url: finalAttachmentUrl, name: attachmentName || 'Attachment' } : undefined),
    clientMsgId,
    mentions: Array.isArray(mentions) ? mentions : [],
    readBy: [{ user: senderId, readAt: new Date() }],
  });

  chat.lastMessage = message._id;
  chat.lastActivityAt = new Date();
  await chat.save();

  const populated = await message.populate('sender', 'firstName lastName profile.avatar email');

  // Notify other participants
  const others = chat.participants.filter((p) => String(p) !== String(senderId));
  const senderName = `${populated.sender.firstName} ${populated.sender.lastName}`.trim();
  const preview = textContent || (finalType === 'file' ? 'Sent an attachment' : 'New message');
  const chatTitle = chat.title || (chat.type === 'direct' ? 'Direct Message' : 'Chat');

  const mentionIds = (mentions || []).map(String);
  const mentionRecipients = others.filter((p) => mentionIds.includes(String(p)));
  const normalRecipients = others.filter((p) => !mentionIds.includes(String(p)));

  await Promise.all([
    ...mentionRecipients.map((recipientId) =>
      notificationService.create({
        recipient: recipientId,
        type: 'mention',
        title: `${senderName} mentioned you in ${chatTitle}`,
        body: preview.slice(0, 100),
        link: `/chat/${chatId}`,
      })
    ),
    ...normalRecipients.map((recipientId) =>
      notificationService.create({
        recipient: recipientId,
        type: 'message',
        title: chat.type === 'group' || chat.type === 'team' ? `${senderName} in ${chat.title}` : `Message from ${senderName}`,
        body: preview.slice(0, 100),
        link: `/chat/${chatId}`,
      })
    ),
  ]);

  return populated;
};

exports.searchMyMessages = async (userId, query) => {
  if (!query || !String(query).trim()) return [];
  const term = String(query).trim();

  const myChats = await Chat.find({ participants: userId }).select('_id');
  const chatIds = myChats.map((c) => c._id);

  const messages = await Message.find({
    chat: { $in: chatIds },
    content: { $regex: term, $options: 'i' },
    isDeleted: false,
  })
    .populate('sender', 'firstName lastName email profile.avatar')
    .populate('chat', 'title type')
    .sort({ createdAt: -1 })
    .limit(30);

  return messages;
};

exports.listMessages = async (chatId, userId, { page = 1, limit = 50, search }) => {
  const isParticipant = await exports.isParticipant(chatId, userId);
  if (!isParticipant) throw ApiError.forbidden('You are not a participant in this chat');

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const filter = { chat: chatId, isDeleted: false };
  if (search && String(search).trim()) {
    filter.content = { $regex: String(search).trim(), $options: 'i' };
  }

  const messages = await Message.find(filter)
    .populate('sender', 'firstName lastName profile.avatar email')
    .sort({ createdAt: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  return messages.reverse(); // oldest-first for natural rendering in the thread
};

exports.markMessageRead = async (messageId, userId) => {
  const message = await Message.findById(messageId);
  if (!message) return null;
  if (!message.readBy.some((r) => String(r.user) === String(userId))) {
    message.readBy.push({ user: userId, readAt: new Date() });
    await message.save();
  }
  return message;
};

exports.markChatRead = async (chatId, userId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId });
  if (!chat) throw ApiError.notFound('Chat not found');

  await Message.updateMany(
    {
      chat: chatId,
      'readBy.user': { $ne: userId },
      isDeleted: false,
    },
    {
      $push: { readBy: { user: userId, readAt: new Date() } },
    }
  );

  return { success: true };
};

exports.addParticipant = async (chatId, userId, actorId) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw ApiError.notFound('Chat not found');
  if (chat.type !== 'group') throw ApiError.badRequest('Cannot add participants to a direct chat');
  if (!chat.admins.some((a) => String(a) === String(actorId))) {
    throw ApiError.forbidden('Only group admins can add participants');
  }

  if (!chat.participants.some((p) => String(p) === String(userId))) {
    chat.participants.push(userId);
    await chat.save();
  }
  return chat.populate('participants', 'firstName lastName email role profile.avatar');
};

exports.removeParticipant = async (chatId, userId, actorId) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw ApiError.notFound('Chat not found');
  if (chat.type !== 'group') throw ApiError.badRequest('Cannot remove participants from a direct chat');
  if (!chat.admins.some((a) => String(a) === String(actorId))) {
    throw ApiError.forbidden('Only group admins can remove participants');
  }

  chat.participants = chat.participants.filter((p) => String(p) !== String(userId));
  await chat.save();
  return chat.populate('participants', 'firstName lastName email role profile.avatar');
};

exports.searchUsers = async (currentUserId, query = '') => {
  const term = String(query).trim();
  const filter = {
    _id: { $ne: currentUserId },
    isActive: true,
  };
  if (term) {
    const regex = new RegExp(term, 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { email: regex }];
  }
  return User.find(filter)
    .select('firstName lastName email role profile.avatar company college')
    .limit(20);
};

exports.uploadAttachment = async (chatId, userId, file) => {
  const isParticipant = await exports.isParticipant(chatId, userId);
  if (!isParticipant) throw ApiError.forbidden('You are not a participant in this chat');

  if (!file || !file.buffer) {
    throw ApiError.badRequest('No file uploaded');
  }

  try {
    const isImage = file.mimetype.startsWith('image/');
    const result = await uploadBuffer(file.buffer, {
      folder: 'prashikshan/chats',
      resource_type: isImage ? 'image' : 'raw',
    });
    return {
      url: result.secure_url || result.url,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  } catch (error) {
    // If Cloudinary is not configured locally, fallback to base64 data URI
    const base64 = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    return {
      url: base64,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  }
};