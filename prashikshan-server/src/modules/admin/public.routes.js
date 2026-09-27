const express = require('express');
const authenticate = require('../../middlewares/auth');
const adminController = require('./admin.controller');

const router = express.Router();

// Any signed-in user can see announcements targeted at their role
router.get('/announcements', authenticate, adminController.listAnnouncements);

// CMS pages (About Us, Privacy Policy, etc.) are public — no auth required
router.get('/pages/:slug', adminController.getCmsPage);

module.exports = router;