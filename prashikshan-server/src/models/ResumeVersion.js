const mongoose = require('mongoose');

const resumeVersionSchema = new mongoose.Schema(
  {
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    versionNumber: {
      type: Number,
      required: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Saved Snapshot',
    },
    templateId: {
      type: String,
      default: 'modern',
    },
    snapshotData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

resumeVersionSchema.index({ resumeId: 1, versionNumber: -1 });

module.exports = mongoose.models.ResumeVersion || mongoose.model('ResumeVersion', resumeVersionSchema);
