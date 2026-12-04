const mongoose = require('mongoose');

const mentorshipSessionSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 30 },
    agenda: String,
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled' },
    notes: String, // mentor's notes, filled on completion
    rating: { type: Number, min: 1, max: 5 }, // mentee's rating of this session
    menteeFeedback: { type: String, maxlength: 1000 },
    reminder24hSent: { type: Boolean, default: false },
    reminder1hSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

mentorshipSessionSchema.index({ mentor: 1, scheduledAt: -1 });
mentorshipSessionSchema.index({ mentee: 1, scheduledAt: -1 });

module.exports = mongoose.models.MentorshipSession || mongoose.model('MentorshipSession', mentorshipSessionSchema);
