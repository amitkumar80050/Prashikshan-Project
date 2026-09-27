const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, unique: true, trim: true },
    industry: { type: String, trim: true },
    size: { type: String, enum: ['startup', 'small', 'medium', 'large', 'enterprise'], default: 'small' },
    website: String,
    description: String,
    headquarters: { city: String, state: String, country: String },
    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

companySchema.index({ name: 1 });
companySchema.index({ isVerified: 1 });

module.exports = mongoose.models.Company || mongoose.model('Company', companySchema);