const mongoose = require('mongoose');

const internshipApplicationSchema = new mongoose.Schema(
  {
    internship: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewing', 'offered', 'selected', 'rejected', 'withdrawn', 'ongoing', 'completed', 'terminated'],
      default: 'applied',
      index: true,
    },
    resumeUrl: String, // snapshot at time of application
    coverNote: String,

    // Populated once selected and the internship begins
    startDate: Date,
    endDate: Date,
    collegeMentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyMentor: { type: String },

    completionFeedback: {
      rating: { type: Number, min: 1, max: 5 },
      comments: String,
      wouldRehire: Boolean,
      submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      submittedAt: Date,
    },

    certificateId: { type: mongoose.Schema.Types.ObjectId, ref: 'Certificate' },
    offerLetter: { type: mongoose.Schema.Types.ObjectId, ref: 'OfferLetter' },
    mentorEvaluation: {
      rating: { type: Number, min: 1, max: 5 },
      comments: String,
      skillsAssessed: [{ skill: String, rating: { type: Number, min: 1, max: 5 } }],
      evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      evaluatedAt: Date,
    },

    timeline: [
      {
        status: String,
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: String,
      },
    ],

    tasks: [
      {
        title: { type: String, required: true, trim: true, maxlength: 160 },
        description: { type: String, trim: true, maxlength: 1000 },
        status: {
          type: String,
          enum: ['todo', 'in_progress', 'under_review', 'completed'],
          default: 'todo',
        },
        dueDate: Date,
        assignedByRole: { type: String, default: 'student' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

internshipApplicationSchema.index({ internship: 1, student: 1 }, { unique: true });
internshipApplicationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.models.InternshipApplication || mongoose.model('InternshipApplication', internshipApplicationSchema);
