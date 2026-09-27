const mongoose = require('mongoose');

const weeklyReportSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'InternshipApplication', required: true, index: true },
    weekNumber: { type: Number, required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    summary: { type: String, required: true },
    attachmentUrl: String,
    status: { type: String, enum: ['submitted', 'approved', 'rejected'], default: 'submitted' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewComments: String,
    reviewedAt: Date,
  },
  { timestamps: true }
);

weeklyReportSchema.index({ application: 1, weekNumber: 1 }, { unique: true });

module.exports = mongoose.models.WeeklyReport || mongoose.model('WeeklyReport', weeklyReportSchema);