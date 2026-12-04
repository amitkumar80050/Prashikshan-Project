const mongoose = require('mongoose');

const mentorshipTaskSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: {
      type: String,
      enum: ['coding_challenge', 'case_study', 'milestone', 'resume_prep', 'mock_interview'],
      default: 'milestone',
    },
    dueDate: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'submitted', 'completed'],
      default: 'pending',
    },
    submissionUrl: { type: String, trim: true },
    mentorNotes: { type: String, trim: true },
  },
  { timestamps: true }
);

mentorshipTaskSchema.index({ mentor: 1, mentee: 1, createdAt: -1 });

module.exports = mongoose.models.MentorshipTask || mongoose.model('MentorshipTask', mentorshipTaskSchema);
