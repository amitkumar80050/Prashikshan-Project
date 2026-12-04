const mongoose = require('mongoose');

const stageHistorySchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, trim: true },
  },
  { _id: false }
);

const driveApplicationSchema = new mongoose.Schema(
  {
    driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'PlacementDrive', required: true, index: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    roleTitle: { type: String, trim: true },
    resumeSnapshotUrl: { type: String, trim: true },
    studentConfirmed: { type: Boolean, default: true },
    stage: {
      type: String,
      enum: ['applied', 'shortlisted', 'aptitude', 'technical', 'hr', 'selected', 'offered', 'rejected'],
      default: 'applied',
      index: true,
    },
    appliedAt: { type: Date, default: Date.now },
    stageHistory: [stageHistorySchema],
  },
  { timestamps: true }
);

driveApplicationSchema.index({ driveId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.models.DriveApplication || mongoose.model('DriveApplication', driveApplicationSchema);
