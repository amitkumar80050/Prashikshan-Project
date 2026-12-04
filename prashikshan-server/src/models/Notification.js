
const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'message', 'mention', 'application_update', 'interview', 'interview_scheduled',
        'new_posting', 'job_alert', 'mentorship', 'course', 'course_update', 'forum_reply',
        'meeting_invite', 'class_reminder', 'assignment_deadline', 'certificate_issued',
        'system', 'team_invite', 'task_assigned', 'task_comment', 'task_completed',
        'event_registration', 'event_reminder', 'event_update',
        'hackathon_registered', 'hackathon_submission', 'hackathon_results',
        'alumni_connect', 'alumni_referral', 'alumni_message',
        'forum_accepted', 'forum_mention'
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, default: '', trim: true, maxlength: 1000 },
    link: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date, default: null },
    channel: { type: String, enum: ['in_app', 'email', 'push'], default: 'in_app' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    deliveryStatus: {
      in_app: { type: String, enum: ['sent', 'failed'], default: 'sent' },
      email: { type: String, enum: ['sent', 'failed', 'skipped', 'pending'], default: 'pending' },
      push: { type: String, enum: ['sent', 'failed', 'skipped', 'pending'], default: 'pending' },
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);