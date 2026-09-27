const express = require('express');
const collegeController = require('./college.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');
const {
  validateCreateCollege,
  validateDepartment,
  validateFacultyInvite,
  validateAttendance,
  validateNotice,
} = require('./college.validation');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('super_admin', 'college_admin'), validateCreateCollege, collegeController.create);
router.get('/', authorize('super_admin'), collegeController.list);
router.get('/:id', collegeController.getById);
router.patch('/:id', authorize('super_admin', 'college_admin'), collegeController.update);
router.patch('/:id/verify', authorize('super_admin'), collegeController.verify);

router.get('/:id/dashboard', authorize('super_admin', 'college_admin', 'placement_officer'), collegeController.getDashboard);
router.get('/:id/reports/placement', authorize('super_admin', 'college_admin', 'placement_officer'), collegeController.getPlacementReport);

router.post('/:id/departments', authorize('super_admin', 'college_admin'), validateDepartment, collegeController.addDepartment);
router.patch('/:id/departments/:deptId', authorize('super_admin', 'college_admin'), collegeController.updateDepartment);
router.delete('/:id/departments/:deptId', authorize('super_admin', 'college_admin'), collegeController.removeDepartment);

router.get('/:id/faculty', authorize('super_admin', 'college_admin'), collegeController.listFaculty);
router.post('/:id/faculty', authorize('super_admin', 'college_admin'), validateFacultyInvite, collegeController.inviteFaculty);
router.delete('/:id/faculty/:userId', authorize('super_admin', 'college_admin'), collegeController.removeFaculty);

router.post(
  '/:id/attendance',
  authorize('super_admin', 'college_admin', 'mentor', 'trainer'),
  validateAttendance,
  collegeController.markAttendance
);
router.get('/:id/attendance', authorize('super_admin', 'college_admin', 'mentor', 'trainer', 'placement_officer'), collegeController.getAttendanceSummary);

router.post('/:id/notices', authorize('super_admin', 'college_admin', 'placement_officer'), validateNotice, collegeController.createNotice);
router.get('/:id/notices', collegeController.listNotices);
router.delete('/:id/notices/:noticeId', authorize('super_admin', 'college_admin'), collegeController.deleteNotice);

module.exports = router;