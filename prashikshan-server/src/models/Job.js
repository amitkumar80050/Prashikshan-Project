const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'HR', required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    jobType: { type: String, enum: ['full-time', 'part-time', 'contract', 'remote'], default: 'full-time' },
    department: String,
    location: String,
    skillsRequired: [String],
    experienceRequired: { min: { type: Number, default: 0 }, max: { type: Number, default: 0 } },
    salaryRange: { min: Number, max: Number, currency: { type: String, default: 'INR' } },
    openings: { type: Number, default: 1 },
    eligibility: {
      minCGPA: Number,
      allowedBranches: [String],
      passingYear: [Number],
    },
    applicationDeadline: Date,
    status: { type: String, enum: ['draft', 'open', 'closed', 'archived'], default: 'open' },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Application' }],
  },
  { timestamps: true }
);

jobSchema.plugin(require('./plugins/softDelete.plugin'));
jobSchema.index({ title: 'text', description: 'text' });
jobSchema.index({ status: 1 });
jobSchema.index({ skillsRequired: 1 });


module.exports = mongoose.models.Job || mongoose.model('Job', jobSchema);