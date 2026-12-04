const mongoose = require('mongoose');

const aiResumeAnalysisSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      default: null,
    },
    targetRole: {
      type: String,
      trim: true,
      default: 'General Role',
    },
    jdHash: {
      type: String,
      default: null,
    },
    atsScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    structuredFeedback: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
  },
  { timestamps: true }
);

aiResumeAnalysisSchema.index({ studentId: 1, createdAt: -1 });

module.exports =
  mongoose.models.AiResumeAnalysis || mongoose.model('AiResumeAnalysis', aiResumeAnalysisSchema);
