const mongoose = require('mongoose');

const projectReviewSchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, required: true },
    suggestedImprovements: String,
  },
  { timestamps: true }
);

projectReviewSchema.index({ project: 1, createdAt: -1 });

module.exports = mongoose.models.ProjectReview || mongoose.model('ProjectReview', projectReviewSchema);