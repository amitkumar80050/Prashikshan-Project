const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
    },
    enrollmentNumber: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },
    department: { type: String, trim: true },
    course: { type: String, trim: true },
    year: { type: Number, min: 1, max: 6 },
    semester: { type: Number, min: 1, max: 12 },
    cgpa: { type: Number, min: 0, max: 10, default: 0 },
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer_not_to_say'],
      default: 'prefer_not_to_say',
    },

    education: [
      {
        level: {
          type: String,
          enum: ['secondary', 'higher_secondary', 'undergraduate', 'postgraduate', 'other'],
          required: true,
        },
        institution: { type: String, required: true, trim: true },
        board: String,
        fieldOfStudy: String,
        startYear: Number,
        endYear: Number,
        percentageOrCgpa: Number,
      },
    ],

    skills: [
      {
        name: { type: String, required: true, trim: true },
        level: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced', 'expert'],
          default: 'beginner',
        },
        yearsOfExperience: { type: Number, default: 0 },
      },
    ],

    achievements: [
      {
        title: { type: String, required: true, trim: true },
        description: String,
        date: Date,
        type: {
          type: String,
          enum: ['academic', 'sports', 'cultural', 'technical', 'social', 'other'],
          default: 'other',
        },
        issuer: String,
      },
    ],

    resume: {
      url: String,
      publicId: String,
      version: { type: Number, default: 0 },
      uploadedAt: Date,
    },

    portfolio: {
      socialLinks: {
        github: String,
        linkedin: String,
        twitter: String,
        website: String,
      },
      githubStats: {
        publicRepos: Number,
        followers: Number,
        syncedAt: Date,
      },
      projects: [
        {
          title: { type: String, required: true, trim: true },
          description: String,
          link: String,
          techStack: [String],
        },
      ],
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studentSchema.index({ college: 1, department: 1 });
studentSchema.index({ cgpa: -1 });

studentSchema.methods.getProfileCompletion = function getProfileCompletion() {
  const checks = [
    !!this.department,
    !!this.course,
    !!this.year,
    this.education.length > 0,
    this.skills.length > 0,
    !!this.resume?.url,
    !!this.portfolio?.socialLinks?.github || !!this.portfolio?.socialLinks?.linkedin,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
};

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);