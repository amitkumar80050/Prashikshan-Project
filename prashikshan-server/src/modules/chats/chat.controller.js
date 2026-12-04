
const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const chatService = require('./chat.service');

exports.createDirect = catchAsync(async (req, res) => {
  const chat = await chatService.getOrCreateDirectChat(req.user._id.toString(), req.body.userId);
  sendSuccess(res, { statusCode: 201, message: 'Chat ready', data: chat });
});

exports.createGroup = catchAsync(async (req, res) => {
  const chat = await chatService.createGroupChat(req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Group created', data: chat });
});

exports.createTeamChat = catchAsync(async (req, res) => {
  const teamId = req.params.teamId || req.body.teamId;
  const chat = await chatService.getOrCreateTeamChat(req.user._id.toString(), teamId);
  sendSuccess(res, { statusCode: 201, message: 'Team chat ready', data: chat });
});

// Unified create endpoint for /chats POST fallback
exports.createChat = catchAsync(async (req, res) => {
  const { userId, participantIds, type, title, teamId } = req.body;
  const currentUserId = req.user._id.toString();
  if (type === 'team' || teamId) {
    const chat = await chatService.getOrCreateTeamChat(currentUserId, teamId || req.body.team);
    return sendSuccess(res, { statusCode: 201, message: 'Team chat ready', data: chat });
  }

  if (type === 'group' || (Array.isArray(participantIds) && participantIds.length > 1 && title)) {
    const chat = await chatService.createGroupChat(currentUserId, { title, participantIds });
    return sendSuccess(res, { statusCode: 201, message: 'Group created', data: chat });
  }

  const otherId = userId || (Array.isArray(participantIds) ? participantIds[0] : null);
  const chat = await chatService.getOrCreateDirectChat(currentUserId, otherId);
  return sendSuccess(res, { statusCode: 201, message: 'Chat ready', data: chat });
});

exports.searchMyMessages = catchAsync(async (req, res) => {
  const messages = await chatService.searchMyMessages(req.user._id.toString(), req.query.q || req.query.search);
  sendSuccess(res, { data: messages });
});

exports.listMine = catchAsync(async (req, res) => {
  const chats = await chatService.listMyChats(req.user._id.toString());
  sendSuccess(res, { data: chats });
});

exports.getById = catchAsync(async (req, res) => {
  const chat = await chatService.getChatById(req.params.id, req.user._id.toString());
  sendSuccess(res, { data: chat });
});

exports.sendMessage = catchAsync(async (req, res) => {
  const message = await chatService.sendMessage(req.params.id, req.user._id.toString(), req.body);
  sendSuccess(res, { statusCode: 201, message: 'Message sent', data: message });
});

exports.listMessages = catchAsync(async (req, res) => {
  const messages = await chatService.listMessages(req.params.id, req.user._id.toString(), req.query);
  sendSuccess(res, { data: messages });
});

exports.markChatRead = catchAsync(async (req, res) => {
  const result = await chatService.markChatRead(req.params.id, req.user._id.toString());
  sendSuccess(res, { message: 'Chat marked as read', data: result });
});

exports.searchUsers = catchAsync(async (req, res) => {
  const users = await chatService.searchUsers(req.user._id.toString(), req.query.q || req.query.search);
  sendSuccess(res, { data: users });
});

exports.uploadAttachment = catchAsync(async (req, res) => {
  const result = await chatService.uploadAttachment(req.params.id, req.user._id.toString(), req.file);
  sendSuccess(res, { statusCode: 201, message: 'Attachment uploaded', data: result });
});

exports.addParticipant = catchAsync(async (req, res) => {
  const chat = await chatService.addParticipant(req.params.id, req.body.userId, req.user._id.toString());
  sendSuccess(res, { message: 'Participant added', data: chat });
});

exports.removeParticipant = catchAsync(async (req, res) => {
  const chat = await chatService.removeParticipant(req.params.id, req.params.userId, req.user._id.toString());
  sendSuccess(res, { message: 'Participant removed', data: chat });
});