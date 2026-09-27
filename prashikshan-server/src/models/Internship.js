const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    department: String,
    duration: {
      value: { type: Number, required: true },
      unit: { type: String, enum: ['weeks', 'months'], default: 'months' },
    },
    stipend: {
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      isPaid: { type: Boolean, default: true },
    },
    location: {
      mode: { type: String, enum: ['remote', 'onsite', 'hybrid'], required: true },
      city: String,
      country: String,
    },
    skillsRequired: [String],
    eligibility: {
      minCgpa: Number,
      years: [Number], // e.g. [2, 3, 4]
      departments: [String],
    },
    openings: { type: Number, default: 1 },
    applicationDeadline: { type: Date, required: true, index: true },
    startDate: Date,
    status: { type: String, enum: ['draft', 'published', 'closed', 'archived'], default: 'draft', index: true },
    applicantCount: { type: Number, default: 0 },
    isPPO: { type: Boolean, default: false },
  },
  { timestamps: true }
);

internshipSchema.index({ company: 1, status: 1 });
internshipSchema.index({ skillsRequired: 1 });

module.exports = mongoose.models.Internship || mongoose.model('Internship', internshipSchema);