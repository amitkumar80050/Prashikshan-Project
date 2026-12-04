const mongoose = require('mongoose');
const crypto = require('crypto');

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', index: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 30 },
    roomId: { type: String, unique: true },
    status: { type: String, enum: ['scheduled', 'ongoing', 'completed', 'cancelled'], default: 'scheduled' },
    reminder24hSent: { type: Boolean, default: false },
    reminder1hSent: { type: Boolean, default: false },
    notes: String,
  },
  { timestamps: true }
);

meetingSchema.pre('save', function preSave(next) {
  if (!this.roomId) {
    this.roomId = `prashikshan-${crypto.randomBytes(8).toString('hex')}`;
  }
  next();
});

meetingSchema.virtual('joinUrl').get(function joinUrl() {
  return `https://meet.jit.si/${this.roomId}`;
});

meetingSchema.set('toJSON', { virtuals: true });
meetingSchema.index({ host: 1, scheduledAt: -1 });
meetingSchema.index({ participants: 1, scheduledAt: -1 });
meetingSchema.index({ batchId: 1, scheduledAt: -1 });

module.exports = mongoose.models.Meeting || mongoose.model('Meeting', meetingSchema);