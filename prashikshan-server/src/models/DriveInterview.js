const mongoose = require('mongoose');

const driveInterviewSchema = new mongoose.Schema(
  {
    driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'PlacementDrive', required: true, index: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'DriveApplication' },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: { type: String, trim: true },
    roundType: {
      type: String,
      enum: ['pre_placement_talk', 'aptitude_test', 'technical_panel', 'hr_interview'],
      default: 'technical_panel',
    },
    panelName: { type: String, trim: true, default: 'Panel A' },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 45, min: 15, max: 240 },
    mode: { type: String, enum: ['online', 'onsite', 'hybrid'], default: 'online' },
    meetingLink: { type: String, trim: true },
    venue: { type: String, trim: true },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'rescheduled'],
      default: 'scheduled',
    },
    feedback: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

driveInterviewSchema.index({ driveId: 1, scheduledAt: 1 });

module.exports = mongoose.models.DriveInterview || mongoose.model('DriveInterview', driveInterviewSchema);
