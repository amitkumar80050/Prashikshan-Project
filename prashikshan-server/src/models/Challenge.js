const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['learning', 'projects', 'community', 'streak', 'hackathons'],
      default: 'learning',
    },
    type: {
      type: String,
      enum: ['daily', 'weekly', 'milestone'],
      default: 'weekly',
      index: true,
    },
    xpReward: {
      type: Number,
      required: true,
      default: 50,
    },
    badgeReward: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Badge',
      default: null,
    },
    targetMetric: {
      type: String,
      required: true,
    },
    targetCount: {
      type: Number,
      required: true,
      default: 1,
    },
    startDate: {
      type: Date,
      default: null,
    },
    endDate: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Challenge || mongoose.model('Challenge', challengeSchema);
