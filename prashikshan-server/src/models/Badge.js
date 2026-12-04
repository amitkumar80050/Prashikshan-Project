const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      default: 'award',
    },
    category: {
      type: String,
      enum: ['learning', 'projects', 'community', 'streak', 'hackathons', 'general'],
      default: 'general',
      index: true,
    },
    tier: {
      type: String,
      enum: ['bronze', 'silver', 'gold', 'platinum', 'diamond'],
      default: 'bronze',
      index: true,
    },
    xpReward: {
      type: Number,
      default: 50,
    },
    criteria: {
      metric: { type: String, required: true },
      count: { type: Number, required: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Badge || mongoose.model('Badge', badgeSchema);
