const mongoose = require('mongoose');

const eventFeedbackSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    recommended: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// One feedback per user per event
eventFeedbackSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports =
  mongoose.models.EventFeedback ||
  mongoose.model('EventFeedback', eventFeedbackSchema);
