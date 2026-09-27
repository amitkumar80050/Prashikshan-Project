const crypto = require('crypto');
const TrainingCertificate = require('../../models/TrainingCertificate');

function generateCertificateNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `PRASH-LMS-${year}-${random}`;
}

/**
 * Called by progressTracker once a student's CourseProgress hits 100%.
 * Idempotent — the unique (studentId, courseId) index means a duplicate
 * completion event just resolves to the existing certificate.
 */
exports.issueForCompletion = async (studentId, courseId, batchId) => {
  const existing = await TrainingCertificate.findOne({ studentId, courseId });
  if (existing) return existing;

  return TrainingCertificate.create({
    studentId,
    courseId,
    batchId,
    certificateNumber: generateCertificateNumber(),
  });
};

exports.listForStudent = (studentId) => TrainingCertificate.find({ studentId }).populate('courseId', 'title category');

exports.verifyByCertificateNumber = (certificateNumber) =>
  TrainingCertificate.findOne({ certificateNumber }).populate('studentId courseId');