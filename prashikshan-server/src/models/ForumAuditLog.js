const mongoose = require('mongoose');

const forumAuditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        'pin_question',
        'unpin_question',
        'close_question',
        'reopen_question',
        'hide_question',
        'restore_question',
        'delete_question',
        'hide_answer',
        'restore_answer',
        'delete_answer',
        'delete_comment',
        'resolve_report',
        'dismiss_report',
      ],
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ['question', 'answer', 'comment', 'report'],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      default: '',
      trim: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

forumAuditLogSchema.index({ createdAt: -1 });

module.exports = mongoose.models.ForumAuditLog || mongoose.model('ForumAuditLog', forumAuditLogSchema);
