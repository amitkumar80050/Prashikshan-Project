const mongoose = require('mongoose');

const hrSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    designation: String,
    department: String,
    contactNumber: String,
    role: { type: String, enum: ['recruiter', 'hr_manager', 'admin_hr'], default: 'recruiter' },
    permissions: {
      canPostJobs: { type: Boolean, default: true },
      canPostInternships: { type: Boolean, default: true },
      canScheduleInterviews: { type: Boolean, default: true },
      canViewAnalytics: { type: Boolean, default: false },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

hrSchema.index({ user: 1, company: 1 }, { unique: true });

module.exports = mongoose.model('HR', hrSchema);