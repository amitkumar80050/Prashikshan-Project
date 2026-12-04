const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
      default: 'Software Engineering Resume',
    },
    targetRole: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    templateId: {
      type: String,
      enum: ['modern', 'classic', 'technical', 'minimalist'],
      default: 'modern',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    sections: {
      personalInfo: {
        fullName: { type: String, trim: true, default: '' },
        email: { type: String, trim: true, default: '' },
        phone: { type: String, trim: true, default: '' },
        location: { type: String, trim: true, default: '' },
        headline: { type: String, trim: true, default: '' },
        website: { type: String, trim: true, default: '' },
        linkedin: { type: String, trim: true, default: '' },
        github: { type: String, trim: true, default: '' },
        summary: { type: String, trim: true, maxlength: 2000, default: '' },
      },
      education: [
        {
          institution: { type: String, trim: true },
          degree: { type: String, trim: true },
          years: { type: String, trim: true },
          score: { type: String, trim: true },
          coursework: { type: String, trim: true },
          visible: { type: Boolean, default: true },
        },
      ],
      skills: {
        languages: [String],
        frameworks: [String],
        tools: [String],
        softSkills: [String],
        items: [String],
      },
      experience: [
        {
          role: { type: String, trim: true },
          company: { type: String, trim: true },
          dates: { type: String, trim: true },
          location: { type: String, trim: true },
          bullets: [String],
          visible: { type: Boolean, default: true },
        },
      ],
      projects: [
        {
          title: { type: String, trim: true },
          tech: { type: String, trim: true },
          description: { type: String, trim: true },
          bullets: [String],
          link: { type: String, trim: true },
          liveUrl: { type: String, trim: true },
          visible: { type: Boolean, default: true },
        },
      ],
      certifications: [
        {
          name: { type: String, trim: true },
          issuer: { type: String, trim: true },
          date: { type: String, trim: true },
          credentialId: { type: String, trim: true },
          url: { type: String, trim: true },
          visible: { type: Boolean, default: true },
        },
      ],
      achievements: [
        {
          title: { type: String, trim: true },
          date: { type: String, trim: true },
          description: { type: String, trim: true },
          visible: { type: Boolean, default: true },
        },
      ],
      languages: [
        {
          name: { type: String, trim: true },
          proficiency: {
            type: String,
            enum: ['Native', 'Fluent', 'Professional', 'Conversational'],
            default: 'Professional',
          },
        },
      ],
      references: {
        availableOnRequest: { type: Boolean, default: true },
        items: [
          {
            name: { type: String, trim: true },
            designation: { type: String, trim: true },
            organization: { type: String, trim: true },
            contact: { type: String, trim: true },
          },
        ],
      },
    },
    visibility: {
      type: String,
      enum: ['private', 'public'],
      default: 'private',
    },
    shareToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    shareExpiresAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ studentId: 1, updatedAt: -1 });

module.exports = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);
