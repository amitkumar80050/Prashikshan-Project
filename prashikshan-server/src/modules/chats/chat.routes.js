const express = require('express');
const chatController = require('./chat.controller');
const authenticate = require('../../middlewares/auth');
const { singleAttachmentUpload } = require('../../middlewares/upload');
const { validateCreateDirectChat, validateCreateGroupChat, validateSendMessage } = require('./chat.validation');

const router = express.Router();

router.use(authenticate);

router.get('/users/search', chatController.searchUsers);
router.get('/messages/search', chatController.searchMyMessages);
router.post('/direct', validateCreateDirectChat, chatController.createDirect);
router.post('/group', validateCreateGroupChat, chatController.createGroup);
router.post('/team/:teamId', chatController.createTeamChat);
router.post('/team', chatController.createTeamChat);
router.post('/', chatController.createChat);
router.get('/', chatController.listMine);
router.get('/:id', chatController.getById);
router.patch('/:id/read', chatController.markChatRead);
router.post('/:id/messages', validateSendMessage, chatController.sendMessage);
router.get('/:id/messages', chatController.listMessages);
router.post('/:id/attachments', singleAttachmentUpload('file'), chatController.uploadAttachment);
router.post('/:id/participants', chatController.addParticipant);
router.delete('/:id/participants/:userId', chatController.removeParticipant);

module.exports = router;