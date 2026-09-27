const mongoose = require('mongoose');

const mentorAssignmentSchema = new mongoose.Schema(
  {
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['active', 'completed', 'ended'], default: 'active' },
  },
  { timestamps: true }
);

mentorAssignmentSchema.index({ mentor: 1, mentee: 1 }, { unique: true });

module.exports = mongoose.models.MentorAssignment || mongoose.model('MentorAssignment', mentorAssignmentSchema);