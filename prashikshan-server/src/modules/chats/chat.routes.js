const express = require('express');
const chatController = require('./chat.controller');
const authenticate = require('../../middlewares/auth');
const { validateCreateDirectChat, validateCreateGroupChat, validateSendMessage } = require('./chat.validation');

const router = express.Router();

router.use(authenticate);

router.post('/direct', validateCreateDirectChat, chatController.createDirect);
router.post('/group', validateCreateGroupChat, chatController.createGroup);
router.get('/', chatController.listMine);
router.get('/:id', chatController.getById);
router.post('/:id/messages', validateSendMessage, chatController.sendMessage);
router.get('/:id/messages', chatController.listMessages);
router.post('/:id/participants', chatController.addParticipant);
router.delete('/:id/participants/:userId', chatController.removeParticipant);

module.exports = router;