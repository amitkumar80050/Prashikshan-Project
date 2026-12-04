const mongoose = require('mongoose');

const skillGapAnalysisSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    targetRole: {
      type: String,
      trim: true,
      required: true,
    },
    targetType: {
      type: String,
      enum: ['Job', 'Internship', 'Role'],
      default: 'Role',
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    matchedSkills: [String],
    missingSkills: [String],
    recommendedSkills: [String],
    roadmap: [
      {
        phase: String,
        duration: String,
        focus: String,
        checkpoints: [String],
      },
    ],
    recommendations: {
      courses: [mongoose.Schema.Types.Mixed],
      internships: [mongoose.Schema.Types.Mixed],
      projects: [mongoose.Schema.Types.Mixed],
      certifications: [String],
    },
  },
  { timestamps: true }
);

skillGapAnalysisSchema.index({ studentId: 1, createdAt: -1 });

module.exports =
  mongoose.models.SkillGapAnalysis || mongoose.model('SkillGapAnalysis', skillGapAnalysisSchema);
