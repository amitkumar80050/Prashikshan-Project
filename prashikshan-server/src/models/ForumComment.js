const mongoose = require('mongoose');

const forumCommentSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ['question', 'answer'],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      minlength: 2,
      maxlength: 1000,
      trim: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

forumCommentSchema.index({ targetType: 1, targetId: 1, createdAt: 1 });

module.exports = mongoose.models.ForumComment || mongoose.model('ForumComment', forumCommentSchema);
