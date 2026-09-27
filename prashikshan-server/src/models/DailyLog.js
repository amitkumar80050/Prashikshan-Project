const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'InternshipApplication', required: true, index: true },
    date: { type: Date, required: true },
    hoursWorked: { type: Number, default: 0 },
    tasksCompleted: { type: String, required: true },
    learnings: String,
    blockers: String,
    mentorApproved: { type: Boolean, default: false },
    mentorRemarks: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

dailyLogSchema.index({ application: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.DailyLog || mongoose.model('DailyLog', dailyLogSchema);