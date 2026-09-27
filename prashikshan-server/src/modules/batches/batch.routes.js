const express = require('express');
const batchController = require('./batch.controller');
const validate = require('../../validate');
const authenticate = require('../../middlewares/auth');
const authorize = require('../../middlewares/rbac');
const { createBatchRules, addStudentsRules } = require('./batch.validation');

const router = express.Router();

router.use(authenticate, authorize('trainer', 'college_admin', 'super_admin'));

router.post('/', createBatchRules, validate, batchController.createBatch);
router.get('/', batchController.listBatches);
router.get('/:batchId', batchController.getBatch);
router.patch('/:batchId', batchController.updateBatch);
router.post('/:batchId/students', addStudentsRules, validate, batchController.addStudents);
router.delete('/:batchId/students/:studentId', batchController.removeStudent);

module.exports = router;