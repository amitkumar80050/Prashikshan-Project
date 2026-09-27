const mongoose = require('mongoose');
const crypto = require('crypto');

const webinarSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    roomId: { type: String, unique: true },
    registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    status: { type: String, enum: ['upcoming', 'live', 'completed', 'cancelled'], default: 'upcoming' },
  },
  { timestamps: true }
);

webinarSchema.pre('save', function preSave(next) {
  if (!this.roomId) this.roomId = `prashikshan-webinar-${crypto.randomBytes(8).toString('hex')}`;
  next();
});

webinarSchema.virtual('joinUrl').get(function joinUrl() {
  return `https://meet.jit.si/${this.roomId}`;
});
webinarSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.models.Webinar || mongoose.model('Webinar', webinarSchema);