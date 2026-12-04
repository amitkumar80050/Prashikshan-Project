const mongoose = require('mongoose');

const mentorRequestSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  message: { type: String, trim: true, maxlength: 1200 },
  goals: [{ type: String, trim: true }],
  status: { type: String, enum: ['pending', 'accepted', 'declined', 'cancelled'], default: 'pending', index: true },
}, { timestamps: true });

mentorRequestSchema.index({ mentor: 1, student: 1, status: 1 });
module.exports = mongoose.models.MentorRequest || mongoose.model('MentorRequest', mentorRequestSchema);
