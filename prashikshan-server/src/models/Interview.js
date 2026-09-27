const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * Polymorphic interview record — schedules against either a job Application
 * or an InternshipApplication via refPath, so one collection/module serves
 * both recruitment flows instead of duplicating scheduling logic.
 */
const interviewSchema = new Schema(
  {
    targetType: { type: String, enum: ['Application', 'InternshipApplication'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true, refPath: 'targetType', index: true },

    round: { type: String, default: 'Round 1' }, // e.g. "Technical", "HR", "Round 2"
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 30 },
    mode: { type: String, enum: ['online', 'onsite', 'phone'], default: 'online' },
    link: { type: String },
    location: { type: String },

    interviewerIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no_show', 'rescheduled'],
      default: 'scheduled',
      index: true,
    },
    feedback: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    recommendation: { type: String, enum: ['advance', 'hold', 'reject'] },

    scheduledBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

interviewSchema.plugin(softDeletePlugin);
interviewSchema.index({ targetType: 1, targetId: 1, scheduledAt: -1 });

module.exports = mongoose.model('Interview', interviewSchema);