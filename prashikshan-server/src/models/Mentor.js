const mongoose = require('mongoose');

const mentorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
    designation: String,
    department: String,
    expertise: [String],
    bio: String,
    experienceYears: { type: Number, default: 0 },
    experience: [
      {
        title: { type: String, trim: true },
        organization: { type: String, trim: true },
        startYear: Number,
        endYear: Number,
        isCurrent: { type: Boolean, default: false },
        highlights: { type: String, trim: true },
      },
    ],
    languages: { type: [String], default: ['English'] },
    sessionPreferences: {
      modes: { type: [String], default: ['online'] },
      defaultDuration: { type: Number, default: 30 },
      bufferMinutes: { type: Number, default: 10 },
      maxDailySessions: { type: Number, default: 6 },
    },
    linkedin: String,
    maxStudentsCapacity: { type: Number, default: 15 },
    availability: [{ dayOfWeek: { type: Number, min: 0, max: 6 }, startTime: String, endTime: String, timezone: { type: String, default: 'Asia/Kolkata' } }],
    blockedDates: [String],
    isAvailable: { type: Boolean, default: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mentorSchema.index({ expertise: 1, department: 1 });
mentorSchema.index({ user: 1 }, { unique: true });
mentorSchema.pre('validate', function validateAvailability(next) {
  const byDay = new Map();
  for (const slot of this.availability || []) {
    const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '');
    if (!validTime(slot.startTime) || !validTime(slot.endTime) || slot.startTime >= slot.endTime) {
      this.invalidate('availability', 'Availability windows must have valid start and end times.');
      break;
    }
    const ranges = byDay.get(slot.dayOfWeek) || [];
    const start = slot.startTime;
    const end = slot.endTime;
    if (ranges.some((range) => start < range.end && end > range.start)) {
      this.invalidate('availability', 'Availability windows cannot overlap on the same day.');
      break;
    }
    ranges.push({ start, end });
    byDay.set(slot.dayOfWeek, ranges);
  }
  next();
});

module.exports = mongoose.model('Mentor', mentorSchema);
