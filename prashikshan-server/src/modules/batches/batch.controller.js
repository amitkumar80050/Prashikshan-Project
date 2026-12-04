const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const batchService = require('./batch.service');

exports.createBatch = catchAsync(async (req, res) => {
  const batch = await batchService.createBatch(req.user.id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Batch created', data: batch });
});

exports.listBatches = catchAsync(async (req, res) => {
  const { items, meta } = await batchService.listBatches(req.query, req.user);
  sendSuccess(res, { message: 'Batches list', data: items, meta });
});

exports.getBatch = catchAsync(async (req, res) => {
  const batch = await batchService.getBatchById(req.params.batchId, req.user);
  sendSuccess(res, { message: 'Batch details', data: batch });
});

exports.listAvailableStudents = catchAsync(async (req, res) => {
  const students = await batchService.listAvailableStudents(req.params.batchId, req.query.search, req.user);
  sendSuccess(res, { message: 'Available students', data: students });
});

exports.updateBatch = catchAsync(async (req, res) => {
  const batch = await batchService.updateBatch(req.params.batchId, req.body, req.user);
  sendSuccess(res, { message: 'Batch updated', data: batch });
});

exports.addStudents = catchAsync(async (req, res) => {
  const batch = await batchService.addStudents(req.params.batchId, req.body.studentIds, req.user);
  sendSuccess(res, { message: 'Students added to batch', data: batch });
});

exports.removeStudent = catchAsync(async (req, res) => {
  const batch = await batchService.removeStudent(req.params.batchId, req.params.studentId, req.user);
  sendSuccess(res, { message: 'Student removed from batch', data: batch });
});