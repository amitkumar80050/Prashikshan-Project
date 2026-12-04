const mongoose = require('mongoose');

const gamificationEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
      index: true,
    },
    entityId: {
      type: String,
      required: true,
      index: true,
    },
    xpAwarded: {
      type: Number,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

// Ensures the exact same event cannot grant duplicate XP! (Acceptance criteria)
gamificationEventSchema.index({ user: 1, eventType: 1, entityId: 1 }, { unique: true });

module.exports =
  mongoose.models.GamificationEvent ||
  mongoose.model('GamificationEvent', gamificationEventSchema);
