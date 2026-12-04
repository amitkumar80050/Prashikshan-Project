const mongoose = require('mongoose');

const eligibilityOverrideSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    overriddenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eligible: { type: Boolean, required: true },
    reason: { type: String, required: true, trim: true },
    overriddenAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const attachedCompanySchema = new mongoose.Schema(
  {
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: { type: String, required: true, trim: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    roleTitle: { type: String, required: true, trim: true },
    ctcLpa: { type: Number, default: 0 },
    openings: { type: Number, default: 1 },
    status: { type: String, enum: ['invited', 'confirmed', 'completed'], default: 'confirmed' },
    registeredAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const placementDriveSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
    title: { type: String, required: true, trim: true },
    academicYear: { type: String, default: '2026-27', trim: true },
    mode: { type: String, enum: ['on-campus', 'virtual', 'hybrid'], default: 'hybrid' },
    venue: { type: String, trim: true, default: 'Main Auditorium / Virtual' },
    description: { type: String, trim: true },
    driveDate: { type: Date },
    registrationWindow: {
      openAt: { type: Date },
      closeAt: { type: Date },
    },
    eligibilityRules: {
      minCgpa: { type: Number, min: 0, max: 10, default: 6.0 },
      allowedBranches: [{ type: String, trim: true }],
      maxBacklogs: { type: Number, min: 0, default: 0 },
      graduationBatch: { type: Number },
      placementPolicy: {
        type: String,
        enum: ['open', 'single_offer', 'dream_tier'],
        default: 'single_offer',
      },
    },
    attachedCompanies: [attachedCompanySchema],
    eligibilityOverrides: [eligibilityOverrideSchema],
    status: {
      type: String,
      enum: ['draft', 'upcoming', 'live', 'closed'],
      default: 'upcoming',
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

placementDriveSchema.index({ collegeId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.models.PlacementDrive || mongoose.model('PlacementDrive', placementDriveSchema);
