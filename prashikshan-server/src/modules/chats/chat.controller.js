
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

exports.addParticipant = catchAsync(async (req, res) => {
  const chat = await chatService.addParticipant(req.params.id, req.body.userId, req.user._id.toString());
  sendSuccess(res, { message: 'Participant added', data: chat });
});

exports.removeParticipant = catchAsync(async (req, res) => {
  const chat = await chatService.removeParticipant(req.params.id, req.params.userId, req.user._id.toString());
  sendSuccess(res, { message: 'Participant removed', data: chat });
});