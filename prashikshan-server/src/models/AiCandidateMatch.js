const mongoose = require('mongoose');

const aiCandidateMatchSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    matchPercentage: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    skillComparison: {
      matched: [String],
      partial: [String],
    },
    educationRelevance: {
      score: Number,
      notes: String,
    },
    experienceRelevance: {
      score: Number,
      highlights: [String],
    },
    evidenceSnippets: [
      {
        criterion: String,
        sourceQuote: String,
      },
    ],
    matchingSkills: [String],
    missingSkills: [String],
    explanationSummary: String,
    interviewFocus: [String],
  },
  { timestamps: true }
);

aiCandidateMatchSchema.index({ jobId: 1, applicationId: 1 });

module.exports =
  mongoose.models.AiCandidateMatch || mongoose.model('AiCandidateMatch', aiCandidateMatchSchema);
