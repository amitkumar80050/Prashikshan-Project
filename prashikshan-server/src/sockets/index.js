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

  const onlineUsers = new Map(); // userId -> count of active sockets

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    const count = (onlineUsers.get(userId) || 0) + 1;
    onlineUsers.set(userId, count);

    logger.info(`Socket connected: ${socket.id} (user ${userId})`);

    // Personal room — lets any part of the app push a notification/DM to this user directly
    socket.join(`user:${userId}`);
    socket.broadcast.emit('presence:online', { userId });
    io.emit('presence:update', { onlineUserIds: Array.from(onlineUsers.keys()) });

    socket.on('presence:list', (callback) => {
      if (typeof callback === 'function') {
        callback({ onlineUserIds: Array.from(onlineUsers.keys()) });
      }
    });

    // --- Join/leave a specific chat room ---
    socket.on('chat:join', async (chatId, callback) => {
      try {
        const isParticipant = await chatService.isParticipant(chatId, userId);
        if (!isParticipant) {
          socket.emit('chat:error', { chatId, message: 'Unauthorized room access' });
          if (typeof callback === 'function') {
            callback({ success: false, message: 'Unauthorized room access' });
          }
          return;
        }
        socket.join(`chat:${chatId}`);
        if (typeof callback === 'function') {
          callback({ success: true, chatId });
        }
      } catch (err) {
        if (typeof callback === 'function') callback({ success: false, message: err.message });
      }
    });

    socket.on('chat:leave', (chatId) => {
      socket.leave(`chat:${chatId}`);
    });

    // --- Send message via socket (supports both message:send and chat:send) ---
    const handleSendMessage = async (payload, callback) => {
      try {
        const {
          chatId,
          content,
          text,
          type = 'text',
          attachmentUrl,
          attachmentName,
          attachment,
          clientMsgId,
          mentions,
        } = payload || {};
        const messageBody = content || text;
        const message = await chatService.sendMessage(chatId, userId, {
          content: messageBody,
          type,
          attachmentUrl,
          attachmentName,
          attachment,
          clientMsgId,
          mentions,
        });
        io.to(`chat:${chatId}`).emit('message:new', message);
        io.to(`chat:${chatId}`).emit('chat:message', message);
        if (callback) callback({ success: true, data: message });
      } catch (err) {
        if (callback) callback({ success: false, message: err.message, error: err.message });
      }
    };

    socket.on('message:send', handleSendMessage);
    socket.on('chat:send', handleSendMessage);

    socket.on('message:read', async ({ chatId, messageId }) => {
      await chatService.markMessageRead(messageId, userId);
      io.to(`chat:${chatId}`).emit('message:read', { messageId, userId, chatId });
      io.to(`chat:${chatId}`).emit('chat:read', { messageId, userId, chatId });
    });

    // --- Typing indicators (supports both typing:start/stop and chat:typing) ---
    socket.on('typing:start', ({ chatId }) => {
      const userName = `${socket.user.firstName} ${socket.user.lastName}`.trim();
      socket.to(`chat:${chatId}`).emit('typing:start', { chatId, userId, userName });
      socket.to(`chat:${chatId}`).emit('chat:typing', { chatId, userId, isTyping: true, userName });
    });

    socket.on('typing:stop', ({ chatId }) => {
      socket.to(`chat:${chatId}`).emit('typing:stop', { chatId, userId });
      socket.to(`chat:${chatId}`).emit('chat:typing', { chatId, userId, isTyping: false });
    });

    socket.on('chat:typing', ({ chatId, isTyping }) => {
      const userName = `${socket.user.firstName} ${socket.user.lastName}`.trim();
      if (isTyping) {
        socket.to(`chat:${chatId}`).emit('typing:start', { chatId, userId, userName });
        socket.to(`chat:${chatId}`).emit('chat:typing', { chatId, userId, isTyping: true, userName });
      } else {
        socket.to(`chat:${chatId}`).emit('typing:stop', { chatId, userId });
        socket.to(`chat:${chatId}`).emit('chat:typing', { chatId, userId, isTyping: false });
      }
    });

    // --- Team Collaboration Socket Events ---
    socket.on('team:join', async (teamId) => {
      try {
        const ProjectTeam = require('../models/ProjectTeam');
        const team = await ProjectTeam.findById(teamId);
        if (!team) return;
        if (socket.user.role === 'super_admin' || team.isMember(userId)) {
          socket.join(`team:${teamId}`);
          logger.info(`User ${userId} joined socket room team:${teamId}`);
        }
      } catch (err) {
        logger.error(`Error joining team socket: ${err.message}`);
      }
    });

    socket.on('team:leave', (teamId) => {
      socket.leave(`team:${teamId}`);
    });

    socket.on('team:message:send', async ({ teamId, content, type = 'text', attachment }, callback) => {
      try {
        const teamService = require('../modules/teams/team.service');
        const message = await teamService.sendMessage(teamId, socket.user, { content, type, attachment });
        if (callback) callback({ success: true, data: message });
      } catch (err) {
        if (callback) callback({ success: false, message: err.message });
      }
    });

    socket.on('team:typing:start', ({ teamId, userName }) => {
      socket.to(`team:${teamId}`).emit('team:typing:start', { teamId, userId, userName: userName || socket.user.fullName });
    });

    socket.on('team:typing:stop', ({ teamId }) => {
      socket.to(`team:${teamId}`).emit('team:typing:stop', { teamId, userId });
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id} (user ${userId})`);
      const current = onlineUsers.get(userId) || 1;
      if (current <= 1) {
        onlineUsers.delete(userId);
        socket.broadcast.emit('presence:offline', { userId });
      } else {
        onlineUsers.set(userId, current - 1);
      }
      io.emit('presence:update', { onlineUserIds: Array.from(onlineUsers.keys()) });
    });
  });
}

module.exports = initSockets;