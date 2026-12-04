const express = require('express');
const resumeController = require('./resume.controller');
const authenticate = require('../../middlewares/auth');
const { authorize } = require('../../middlewares/auth');

const router = express.Router();

router.use(authenticate);
router.use(authorize('student'));

router.get('/', resumeController.list);
router.post('/', resumeController.create);
router.get('/:id', resumeController.getById);
router.put('/:id', resumeController.update);
router.delete('/:id', resumeController.remove);

router.get('/:id/versions', resumeController.listVersions);
router.post('/:id/versions', resumeController.createVersion);
router.post('/:id/restore/:versionId', resumeController.restoreVersion);

router.post('/:id/export', resumeController.exportPdf);
router.patch('/:id/share', resumeController.updateShare);

module.exports = router;
