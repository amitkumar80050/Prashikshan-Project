const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const mentorSessionSchema = new Schema(
  {
    mentorId: { type: Schema.Types.ObjectId, ref: 'Mentor', required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' }, // optional — session may be project-specific

    title: { type: String, default: 'Mentorship session' },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 30 },
    mode: { type: String, enum: ['online', 'in_person'], default: 'online' },
    link: { type: String },
    location: { type: String },

    status: { type: String, enum: ['scheduled', 'completed', 'cancelled', 'no_show'], default: 'scheduled', index: true },
    agenda: { type: String },
    notes: { type: String }, // filled in after the session by the mentor
  },
  { timestamps: true }
);

mentorSessionSchema.plugin(softDeletePlugin);
mentorSessionSchema.index({ mentorId: 1, scheduledAt: -1 });
mentorSessionSchema.index({ studentId: 1, scheduledAt: -1 });

module.exports = mongoose.models.MentorSession || mongoose.model('MentorSession', mentorSessionSchema);