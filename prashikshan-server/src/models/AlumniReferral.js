const mongoose = require('mongoose');

const alumniReferralSchema = new mongoose.Schema(
  {
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    alumniProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlumniProfile',
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    jobId: {
      type: String,
      trim: true,
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: 'Remote / Hybrid',
    },
    employmentType: {
      type: String,
      enum: ['full_time', 'internship', 'contract', 'part_time'],
      default: 'full_time',
    },
    experienceRequired: {
      type: String,
      default: 'Freshers / 0-2 Years',
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active',
      index: true,
    },
    referralLimit: {
      type: Number,
      default: 15,
    },
    referralsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

alumniReferralSchema.index({ companyName: 1, status: 1 });
alumniReferralSchema.index({ createdAt: -1 });

module.exports =
  mongoose.models.AlumniReferral ||
  mongoose.model('AlumniReferral', alumniReferralSchema);
