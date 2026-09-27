const express = require('express');
const bookmarkController = require('./bookmark.controller');
const authenticate = require('../../middlewares/auth');
const { validateCreateBookmark } = require('./bookmark.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', validateCreateBookmark, bookmarkController.add);
router.post('/toggle', validateCreateBookmark, bookmarkController.toggle);
router.get('/', bookmarkController.listMine);
router.delete('/:targetType/:targetId', bookmarkController.remove);

module.exports = router;