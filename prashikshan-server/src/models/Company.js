const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, unique: true, trim: true },
    industry: { type: String, trim: true },
    size: { type: String, enum: ['startup', 'small', 'medium', 'large', 'enterprise'], default: 'small' },
    website: String,
    logoUrl: String,
    description: String,
    cultureOverview: String,
    socialLinks: {
      linkedin: String,
      twitter: String,
      github: String,
    },
    headquarters: { city: String, state: String, country: String },
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Action Required'],
      default: 'Pending',
    },
    verificationDocs: [
      {
        name: String,
        url: String,
        docType: { type: String, default: 'CIN/GST' },
        domainEmail: String,
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    verificationFeedback: String,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

companySchema.index({ name: 1 });
companySchema.index({ isVerified: 1 });

module.exports = mongoose.models.Company || mongoose.model('Company', companySchema);