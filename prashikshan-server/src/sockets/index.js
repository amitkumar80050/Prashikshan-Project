const jwt = require('jsonwebtoken');
const env = require('../config/env');
const logger = require('../config/logger');
const User = require('../models/User');
const chatService = require('../modules/chats/chat.service');

/**
 * Socket.io wiring for real-time chat, typing indicators, and presence.
 * Notifications are pushed via socketEmitter.emitToUser() from anywhere
 * in the REST layer (see notification.service.js).
 */
function initSockets(io) {
  // --- Auth: verify JWT from socket.handshake.auth.token ---
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication token missing'));

      const payload = jwt.verify(token, env.jwt.accessSecret);
      const user = await User.findById(payload.sub);
      if (!user || !user.isActive) return next(new Error('User not found or inactive'));

      socket.user = user;
      return next();
    } catch (err) {
      return next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    logger.info(`Socket connected: ${socket.id} (user ${userId})`);

    // Personal room — lets any part of the app push a notification/DM to this user directly
    socket.join(`user:${userId}`);
    socket.broadcast.emit('presence:online', { userId });

    // --- Join/leave a specific chat room ---
    socket.on('chat:join', async (chatId) => {
      const isParticipant = await chatService.isParticipant(chatId, userId);
      if (!isParticipant) return;
      socket.join(`chat:${chatId}`);
    });

    socket.on('chat:leave', (chatId) => {
      socket.leave(`chat:${chatId}`);
    });

    // --- Send message via socket (real-time path; REST endpoint is the fallback/persisted path) ---
    socket.on('message:send', async ({ chatId, content, type = 'text', attachmentUrl }, callback) => {
      try {
        const message = await chatService.sendMessage(chatId, userId, { content, type, attachmentUrl });
        io.to(`chat:${chatId}`).emit('message:new', message);
        if (callback) callback({ success: true, data: message });
      } catch (err) {
        if (callback) callback({ success: false, message: err.message });
      }
    });

    socket.on('message:read', async ({ chatId, messageId }) => {
      await chatService.markMessageRead(messageId, userId);
      io.to(`chat:${chatId}`).emit('message:read', { messageId, userId });
    });

    // --- Typing indicators ---
    socket.on('typing:start', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing:start', { chatId, userId });
    });

    socket.on('typing:stop', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing:stop', { chatId, userId });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id} (user ${userId})`);
      socket.broadcast.emit('presence:offline', { userId });
    });
  });
}

module.exports = initSockets;