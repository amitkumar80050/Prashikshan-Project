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

    experience: [
      {
        title: { type: String, required: true, trim: true },
        company: { type: String, required: true, trim: true },
        employmentType: { type: String, enum: ['full_time', 'part_time', 'internship', 'contract', 'volunteer', 'other'], default: 'other' },
        location: { type: String, trim: true },
        startDate: { type: Date, required: true },
        endDate: Date,
        isCurrent: { type: Boolean, default: false },
        description: { type: String, trim: true, maxlength: 2000 },
      },
    ],

    certifications: [
      {
        name: { type: String, required: true, trim: true },
        issuer: { type: String, required: true, trim: true },
        issueDate: Date,
        expirationDate: Date,
        credentialId: { type: String, trim: true },
        credentialUrl: { type: String, trim: true },
      },
    ],

    careerGoal: {
      targetRole: { type: String, trim: true, maxlength: 120 },
      industry: { type: String, trim: true, maxlength: 120 },
      targetDate: Date,
      details: { type: String, trim: true, maxlength: 1000 },
    },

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
      originalName: String,
      mimeType: String,
      data: { type: Buffer, select: false },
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
          repoUrl: String,
          liveUrl: String,
          createdAt: { type: Date, default: Date.now },
          techStack: [String],
        },
      ],
    },

    placementStatus: {
      type: String,
      enum: ['unplaced', 'placed', 'interviewing', 'opted_out'],
      default: 'unplaced',
    },
    companyPlaced: { type: String, trim: true },
    packageLpa: { type: Number, default: 0 },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'flagged'],
      default: 'verified',
    },

    isActive: { type: Boolean, default: true },
    savedInternships: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Internship' }],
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
    !!this.careerGoal?.targetRole,
    this.education.length > 0,
    this.skills.length > 0,
    this.experience.length > 0,
    !!this.resume?.url,
    !!this.portfolio?.socialLinks?.github || !!this.portfolio?.socialLinks?.linkedin,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
};

studentSchema.virtual('profileCompletion').get(function profileCompletion() {
  return this.getProfileCompletion();
});

studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
