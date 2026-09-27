const Chat = require('../../models/Chat');
const Message = require('../../models/Message');
const ApiError = require('../../shared/ApiError');
const { emitToUser } = require('../../utils/socketEmitter');
const notificationService = require('../notifications/notification.service');

exports.isParticipant = async (chatId, userId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId });
  return !!chat;
};

exports.getOrCreateDirectChat = async (userId, otherUserId) => {
  if (userId === otherUserId) throw ApiError.badRequest('Cannot start a chat with yourself');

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

  return chat;
};

exports.createGroupChat = async (userId, { title, participantIds }) => {
  const participants = Array.from(new Set([userId, ...participantIds]));
  return Chat.create({
    type: 'group',
    title,
    participants,
    admins: [userId],
    createdBy: userId,
  });
};

exports.listMyChats = async (userId) => {
  return Chat.find({ participants: userId })
    .populate('participants', 'firstName lastName profile.avatar')
    .populate('lastMessage')
    .sort({ lastActivityAt: -1 });
};

exports.getChatById = async (chatId, userId) => {
  const chat = await Chat.findOne({ _id: chatId, participants: userId }).populate('participants', 'firstName lastName profile.avatar');
  if (!chat) throw ApiError.notFound('Chat not found');
  return chat;
};

exports.sendMessage = async (chatId, senderId, { content, type = 'text', attachmentUrl }) => {
  const chat = await Chat.findOne({ _id: chatId, participants: senderId });
  if (!chat) throw ApiError.forbidden('You are not a participant in this chat');

  const message = await Message.create({
    chat: chatId,
    sender: senderId,
    content,
    type,
    attachmentUrl,
    readBy: [{ user: senderId, readAt: new Date() }],
  });

  chat.lastMessage = message._id;
  chat.lastActivityAt = new Date();
  await chat.save();

  const populated = await message.populate('sender', 'firstName lastName profile.avatar');

  // Notify every other participant not currently viewing the chat
  const others = chat.participants.filter((p) => String(p) !== String(senderId));
  await Promise.all(
    others.map((recipientId) =>
      notificationService.create({
        recipient: recipientId,
        type: 'message',
        title: `New message from ${populated.sender.firstName}`,
        body: content?.slice(0, 100),
        link: `/chats/${chatId}`,
      })
    )
  );

  return populated;
};

exports.listMessages = async (chatId, userId, { page = 1, limit = 50 }) => {
  const isParticipant = await exports.isParticipant(chatId, userId);
  if (!isParticipant) throw ApiError.forbidden('You are not a participant in this chat');

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const messages = await Message.find({ chat: chatId, isDeleted: false })
    .populate('sender', 'firstName lastName profile.avatar')
    .sort({ createdAt: -1 })
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum);

  return messages.reverse(); // oldest-first for rendering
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

exports.addParticipant = async (chatId, userId, actorId) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw ApiError.notFound('Chat not found');
  if (chat.type !== 'group') throw ApiError.badRequest('Cannot add participants to a direct chat');
  if (!chat.admins.some((a) => String(a) === String(actorId))) throw ApiError.forbidden('Only group admins can add participants');

  if (!chat.participants.some((p) => String(p) === String(userId))) {
    chat.participants.push(userId);
    await chat.save();
  }
  return chat;
};

exports.removeParticipant = async (chatId, userId, actorId) => {
  const chat = await Chat.findById(chatId);
  if (!chat) throw ApiError.notFound('Chat not found');
  if (chat.type !== 'group') throw ApiError.badRequest('Cannot remove participants from a direct chat');
  if (!chat.admins.some((a) => String(a) === String(actorId))) throw ApiError.forbidden('Only group admins can remove participants');

  chat.participants = chat.participants.filter((p) => String(p) !== String(userId));
  await chat.save();
  return chat;
};