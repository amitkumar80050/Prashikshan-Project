const express = require('express');
const searchController = require('./search.controller');
const { authenticate } = require('../../middlewares/auth');

const router = express.Router();

router.use(authenticate);

router.get('/', searchController.search);
router.get('/suggestions', searchController.getSuggestions);
router.get('/recent', searchController.getRecentSearches);
router.delete('/recent', searchController.clearRecentSearches);

// Legacy support
router.get('/advanced', searchController.advancedSearch);

module.exports = router;