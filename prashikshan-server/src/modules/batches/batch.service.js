const Batch = require('../../models/Batch');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');

exports.createBatch = (trainerId, payload) => Batch.create({ ...payload, trainerId });

exports.listBatches = async (reqQuery, extraFilter = {}) => {
  const { items, meta } = await buildQuery(Batch, { ...reqQuery, ...extraFilter });
  return { items, meta };
};

exports.getBatchById = async (batchId) => {
  const batch = await Batch.findById(batchId).populate('studentIds', 'userId rollNumber department');
  if (!batch) throw ApiError.notFound('Batch not found');
  return batch;
};

exports.addStudents = async (batchId, studentIds) => {
  const batch = await Batch.findById(batchId);
  if (!batch) throw ApiError.notFound('Batch not found');
  const merged = new Set([...batch.studentIds.map(String), ...studentIds]);
  batch.studentIds = [...merged];
  await batch.save();
  return batch;
};

exports.removeStudent = async (batchId, studentId) => {
  const batch = await Batch.findById(batchId);
  if (!batch) throw ApiError.notFound('Batch not found');
  batch.studentIds = batch.studentIds.filter((id) => id.toString() !== studentId);
  await batch.save();
  return batch;
};

exports.updateBatch = async (batchId, payload) => {
  const batch = await Batch.findByIdAndUpdate(batchId, payload, { new: true });
  if (!batch) throw ApiError.notFound('Batch not found');
  return batch;
};