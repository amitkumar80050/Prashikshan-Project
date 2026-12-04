const mongoose = require('mongoose');

const alumniConnectionSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
      default: 'pending',
      index: true,
    },
    message: {
      type: String,
      trim: true,
      default: 'Hello! I would love to connect with you on the Prashikshan Alumni Network.',
      maxlength: 500,
    },
    connectedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

alumniConnectionSchema.index({ requester: 1, recipient: 1 }, { unique: true });
alumniConnectionSchema.index({ recipient: 1, status: 1 });

module.exports =
  mongoose.models.AlumniConnection ||
  mongoose.model('AlumniConnection', alumniConnectionSchema);
