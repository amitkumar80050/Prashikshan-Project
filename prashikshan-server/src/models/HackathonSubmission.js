const mongoose = require('mongoose');

const hackathonSubmissionSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: true,
      index: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HackathonTeam',
      required: true,
      unique: true,
      index: true,
    },
    problemStatement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProblemStatement',
    },
    projectTitle: { type: String, required: true, trim: true, maxlength: 200 },
    tagline: { type: String, trim: true, maxlength: 300 },
    description: { type: String, required: true },
    techStack: [{ type: String, trim: true }],
    repositoryUrl: { type: String, required: true, trim: true },
    liveDemoUrl: { type: String, trim: true },
    videoDemoUrl: { type: String, trim: true },
    presentationUrl: { type: String, trim: true },
    attachments: [
      {
        name: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    submittedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'evaluated', 'winner', 'finalist'],
      default: 'submitted',
      index: true,
    },
    rank: { type: Number },
    prizeWon: { type: String },
    averageScore: { type: Number, default: 0 },
    totalScore: { type: Number, default: 0 },
    evaluationsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

hackathonSubmissionSchema.index({ hackathon: 1, rank: 1 });
hackathonSubmissionSchema.index({ hackathon: 1, averageScore: -1 });

module.exports =
  mongoose.models.HackathonSubmission ||
  mongoose.model('HackathonSubmission', hackathonSubmissionSchema);
