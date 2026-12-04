/**
 * Services can't import `app` directly (circular dependency risk), so
 * server.js registers the io instance here once at boot, and any
 * service/controller can emit through this helper without needing
 * access to req.app.
 */
let ioInstance = null;

function setIo(io) {
  ioInstance = io;
}

function emitToUser(userId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`user:${userId}`).emit(event, payload);
}

function emitToChat(chatId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`chat:${chatId}`).emit(event, payload);
}

function emitToTeam(teamId, event, payload) {
  if (!ioInstance) return;
  ioInstance.to(`team:${teamId}`).emit(event, payload);
}

function getIo() {
  return ioInstance;
}

module.exports = { setIo, getIo, emitToUser, emitToChat, emitToTeam };
