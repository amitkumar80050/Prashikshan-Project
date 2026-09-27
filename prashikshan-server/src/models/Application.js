const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * Job application (campus/off-campus recruitment). Internship applications
 * are handled separately by InternshipApplication.js.
 */
const applicationSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true, index: true },

    resumeSnapshotUrl: { type: String },
    coverLetter: { type: String },

    status: {
      type: String,
      enum: [
        'applied', 'under_review', 'shortlisted', 'interview_scheduled',
        'interview_completed', 'offered', 'offer_accepted', 'offer_declined',
        'rejected', 'withdrawn', 'placed',
      ],
      default: 'applied',
      index: true,
    },
    statusHistory: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        note: String,
      },
    ],

    // AI candidate ranking (heuristic now; swapped for a real model call in Phase 16)
    aiRankScore: { type: Number, min: 0, max: 100 },
    aiRankDetails: {
      matchedSkills: [String],
      missingSkills: [String],
      cgpaFactor: Number,
      computedAt: Date,
    },

    interviewIds: [{ type: Schema.Types.ObjectId, ref: 'Interview' }],

    offerDetails: {
      salary: Number,
      currency: { type: String, default: 'INR' },
      joiningDate: Date,
      letterUrl: String,
      issuedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      issuedAt: Date,
      respondedAt: Date,
    },
  },
  { timestamps: true }
);

applicationSchema.plugin(softDeletePlugin);
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });
applicationSchema.index({ jobId: 1, status: 1 });
applicationSchema.index({ jobId: 1, aiRankScore: -1 });

module.exports = mongoose.model('Application', applicationSchema);