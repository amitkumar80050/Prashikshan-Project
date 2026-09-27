const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * Lightweight course-completion certificate, auto-issued when
 * CourseProgress hits 100%. Distinct from the platform-wide Certificate
 * model (Phase 18) which adds QR/blockchain-ready verification across
 * courses, internships, and projects — this one is LMS-internal and
 * feeds into that broader model rather than replacing it.
 */
const trainingCertificateSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
    certificateNumber: { type: String, unique: true, required: true },
    pdfUrl: { type: String },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

trainingCertificateSchema.plugin(softDeletePlugin);
trainingCertificateSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('TrainingCertificate', trainingCertificateSchema);