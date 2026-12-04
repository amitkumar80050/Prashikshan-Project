const express = require('express');
const userController = require('./user.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const { singleImageUpload } = require('../../middlewares/upload');
const {
  validateUpdateProfile,
  validateRoleAssignment,
  validateListQuery,
} = require('./user.validation');

const router = express.Router();

router.use(authenticate);

// --- Self-service ("me") routes — must be declared before /:id ---
router.get('/me', userController.getMe);
router.patch('/me', validateUpdateProfile, userController.updateMe);
router.post('/me/avatar', singleImageUpload('avatar'), userController.uploadMyAvatar);
router.get('/me/settings', userController.getMySettings);
router.patch('/me/settings', userController.updateMySettings);
router.patch('/me/change-password', userController.changePassword);

router.get('/', authorize('super_admin', 'college_admin', 'placement_officer'), validateListQuery, userController.list);
router.get('/:id', userController.getById);
router.patch('/:id', validateUpdateProfile, userController.updateProfile);
router.patch('/:id/role', authorize('super_admin', 'college_admin'), validateRoleAssignment, userController.assignRole);
router.patch('/:id/deactivate', authorize('super_admin', 'college_admin'), userController.deactivate);
router.patch('/:id/reactivate', authorize('super_admin', 'college_admin'), userController.reactivate);
router.delete('/:id', authorize('super_admin'), userController.remove);
router.post('/:id/avatar', singleImageUpload('avatar'), userController.uploadAvatar);

module.exports = router;
