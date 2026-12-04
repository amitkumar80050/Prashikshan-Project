const mongoose = require('mongoose');
const crypto = require('crypto');

const speakerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    title: { type: String, trim: true },
    bio: { type: String, trim: true },
    avatarUrl: { type: String, trim: true },
    company: { type: String, trim: true },
  },
  { _id: false }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['webinar', 'workshop', 'hackathon', 'event'],
      default: 'event',
      index: true,
    },
    category: {
      type: String,
      enum: ['technical', 'career', 'entrepreneurship', 'design', 'ai_ml', 'cloud', 'placement', 'other'],
      default: 'technical',
      index: true,
    },
    mode: {
      type: String,
      enum: ['online', 'offline', 'hybrid'],
      default: 'online',
      index: true,
    },
    location: { type: String, trim: true, default: '' },
    meetingLink: { type: String, trim: true, default: '' },
    roomId: { type: String, trim: true, index: true },
    bannerUrl: { type: String, trim: true, default: '' },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    organizerModel: {
      type: String,
      enum: ['User', 'College', 'Company', 'Trainer', 'Mentor'],
      default: 'User',
    },
    speakers: [speakerSchema],
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    capacity: { type: Number, default: 100 }, // 0 or null for unlimited
    registeredCount: { type: Number, default: 0 },
    attendedCount: { type: Number, default: 0 },
    registrationDeadline: { type: Date },
    status: {
      type: String,
      enum: ['draft', 'published', 'ongoing', 'completed', 'cancelled'],
      default: 'published',
      index: true,
    },
    tags: [{ type: String, trim: true }],
    prerequisites: [{ type: String, trim: true }],
    certificateEligible: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0 },
    feedbackCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

// Auto-generate roomId and Jitsi meeting link if online/hybrid and link is not explicitly provided
eventSchema.pre('save', function preSave(next) {
  if (this.mode !== 'offline') {
    if (!this.roomId) {
      this.roomId = `prashikshan-evt-${crypto.randomBytes(6).toString('hex')}`;
    }
    if (!this.meetingLink) {
      this.meetingLink = `https://meet.jit.si/${this.roomId}`;
    }
  }
  next();
});

eventSchema.virtual('joinUrl').get(function joinUrl() {
  if (this.mode === 'offline') return null;
  return this.meetingLink || (this.roomId ? `https://meet.jit.si/${this.roomId}` : null);
});

eventSchema.virtual('isFull').get(function isFull() {
  if (!this.capacity || this.capacity <= 0) return false;
  return this.registeredCount >= this.capacity;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

eventSchema.index({ type: 1, status: 1, startDate: 1 });
eventSchema.index({ organizer: 1, createdAt: -1 });

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
