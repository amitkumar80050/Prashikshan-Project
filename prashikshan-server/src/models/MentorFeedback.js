const mongoose = require('mongoose');

const mentorFeedbackSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['technical', 'soft_skills', 'career', 'general'], default: 'general' },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

mentorFeedbackSchema.index({ mentor: 1, createdAt: -1 });

module.exports = mongoose.models.MentorFeedback || mongoose.model('MentorFeedback', mentorFeedbackSchema);