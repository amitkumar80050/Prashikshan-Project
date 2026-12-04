const mongoose = require('mongoose');

const alumniReferralRequestSchema = new mongoose.Schema(
  {
    referral: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlumniReferral',
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    resumeUrl: {
      type: String,
      required: true,
      trim: true,
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    coverNote: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'referred', 'rejected'],
      default: 'pending',
      index: true,
    },
    feedback: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

alumniReferralRequestSchema.index({ referral: 1, student: 1 }, { unique: true });
alumniReferralRequestSchema.index({ alumni: 1, status: 1 });

module.exports =
  mongoose.models.AlumniReferralRequest ||
  mongoose.model('AlumniReferralRequest', alumniReferralRequestSchema);
