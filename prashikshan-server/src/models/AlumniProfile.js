const mongoose = require('mongoose');

const alumniProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      required: true,
      index: true,
    },
    degree: {
      type: String,
      trim: true,
      default: 'Bachelor of Technology',
    },
    department: {
      type: String,
      trim: true,
      default: 'Computer Science & Engineering',
    },
    graduationYear: {
      type: Number,
      required: true,
      index: true,
    },
    currentCompany: {
      type: String,
      trim: true,
      index: true,
      default: '',
    },
    currentDesignation: {
      type: String,
      trim: true,
      default: '',
    },
    industry: {
      type: String,
      trim: true,
      index: true,
      default: 'Technology & Software',
    },
    location: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: 'India' },
    },
    experienceYears: {
      type: Number,
      default: 1,
      min: 0,
    },
    skills: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    // Social / Professional Links
    linkedinUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    portfolioUrl: { type: String, default: '' },
    twitterUrl: { type: String, default: '' },

    // Mentorship & Referrals toggles
    mentorshipAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    mentorshipTopics: {
      type: [String],
      default: ['Career Guidance', 'Resume Review', 'Interview Prep', 'Industry Insights'],
    },
    referralsAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },

    // Visibility & Privacy Settings (Acceptance Criteria: Visibility settings are respected everywhere)
    visibility: {
      type: String,
      enum: ['public', 'college_only', 'connections_only', 'private'],
      default: 'public',
      index: true,
    },
    showEmail: {
      type: Boolean,
      default: false,
    },
    showPhone: {
      type: Boolean,
      default: false,
    },

    isVerified: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    connectionsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

alumniProfileSchema.index({ currentCompany: 1, graduationYear: 1 });
alumniProfileSchema.index({ college: 1, visibility: 1 });
alumniProfileSchema.index({ skills: 1 });

module.exports =
  mongoose.models.AlumniProfile || mongoose.model('AlumniProfile', alumniProfileSchema);
