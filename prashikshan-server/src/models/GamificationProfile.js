const mongoose = require('mongoose');

const gamificationProfileSchema = new mongoose.Schema(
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
      default: null,
      index: true,
    },
    totalXP: {
      type: Number,
      default: 0,
      index: -1,
    },
    level: {
      type: Number,
      default: 1,
      index: -1,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
    badgesCount: {
      type: Number,
      default: 0,
    },
    weeklyXP: {
      type: Number,
      default: 0,
    },
    monthlyXP: {
      type: Number,
      default: 0,
    },
    title: {
      type: String,
      default: 'Novice Learner',
    },
  },
  { timestamps: true }
);

gamificationProfileSchema.index({ college: 1, totalXP: -1 });

module.exports =
  mongoose.models.GamificationProfile ||
  mongoose.model('GamificationProfile', gamificationProfileSchema);
