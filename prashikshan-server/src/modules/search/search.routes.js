const express = require('express');
const searchController = require('./search.controller');
const authenticate = require('../../middlewares/auth');
const { validateSearchQuery } = require('./search.validation');

const router = express.Router();

router.use(authenticate);

router.get('/', validateSearchQuery, searchController.globalSearch);
router.get('/advanced', searchController.advancedSearch);

module.exports = router;