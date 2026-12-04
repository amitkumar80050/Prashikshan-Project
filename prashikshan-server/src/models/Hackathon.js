const mongoose = require('mongoose');

const judgingCriteriaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    weight: { type: Number, default: 25 },
    maxScore: { type: Number, default: 10 },
  },
  { _id: false }
);

const prizeSchema = new mongoose.Schema(
  {
    position: { type: String, required: true }, // e.g. "1st Place (Grand Winner)"
    prize: { type: String, required: true }, // e.g. "₹1,00,000 + Cloud Credits"
    perks: { type: String },
  },
  { _id: false }
);

const hackathonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    tagline: { type: String, trim: true, maxlength: 300 },
    description: { type: String, required: true },
    theme: { type: String, trim: true, default: 'General Innovation' },
    bannerUrl: { type: String, trim: true },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organizerModel: {
      type: String,
      enum: ['User', 'College', 'Company', 'Trainer'],
      default: 'User',
    },
    mode: {
      type: String,
      enum: ['online', 'offline', 'hybrid'],
      default: 'online',
    },
    venue: { type: String, trim: true },
    registrationStartDate: { type: Date, default: Date.now },
    registrationDeadline: { type: Date, required: true },
    startDate: { type: Date, required: true },
    submissionDeadline: { type: Date, required: true },
    judgingDeadline: { type: Date },
    minTeamSize: { type: Number, default: 1, min: 1 },
    maxTeamSize: { type: Number, default: 4, max: 10 },
    prizePool: {
      total: { type: String, default: '₹1,50,000' },
      breakdown: [prizeSchema],
    },
    judgingCriteria: {
      type: [judgingCriteriaSchema],
      default: [
        { name: 'Innovation & Novelty', description: 'Uniqueness of the solution', weight: 25, maxScore: 10 },
        { name: 'Technical Depth & Architecture', description: 'Robustness, scalability, and code quality', weight: 25, maxScore: 10 },
        { name: 'UI / UX & Design', description: 'Ease of use, aesthetic and polished interface', weight: 25, maxScore: 10 },
        { name: 'Feasibility & Real-world Impact', description: 'Practical deployment viability', weight: 25, maxScore: 10 },
      ],
    },
    judges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['draft', 'registration_open', 'hacking_live', 'judging', 'completed', 'cancelled'],
      default: 'registration_open',
      index: true,
    },
    isResultsPublished: { type: Boolean, default: false, index: true },
    rules: [{ type: String, trim: true }],
    tags: [{ type: String, trim: true }],
    totalTeams: { type: Number, default: 0 },
    totalSubmissions: { type: Number, default: 0 },
    certificateEligible: { type: Boolean, default: true },
    sponsorLogos: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

hackathonSchema.index({ status: 1, startDate: 1 });
hackathonSchema.index({ organizer: 1, createdAt: -1 });

module.exports =
  mongoose.models.Hackathon || mongoose.model('Hackathon', hackathonSchema);
