const mongoose = require('mongoose');

const eventRegistrationSchema = new mongoose.Schema(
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
    status: {
      type: String,
      enum: ['registered', 'attended', 'absent', 'cancelled'],
      default: 'registered',
      index: true,
    },
    registeredAt: { type: Date, default: Date.now, index: true },
    attendedAt: { type: Date },
    certificate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Certificate',
    },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

// Prevent duplicate active registration
eventRegistrationSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports =
  mongoose.models.EventRegistration ||
  mongoose.model('EventRegistration', eventRegistrationSchema);
