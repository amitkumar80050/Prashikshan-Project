const mongoose = require('mongoose');

const forumAnswerSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumQuestion', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, required: true, minlength: 10 },
    votesCount: { type: Number, default: 0 },
    upvotesCount: { type: Number, default: 0 },
    downvotesCount: { type: Number, default: 0 },
    isAccepted: { type: Boolean, default: false, index: true },
    status: {
      type: String,
      enum: ['active', 'hidden', 'deleted'],
      default: 'active',
      index: true,
    },
  },
  { timestamps: true }
);

forumAnswerSchema.index({ question: 1, isAccepted: -1, votesCount: -1, createdAt: 1 });

module.exports = mongoose.models.ForumAnswer || mongoose.model('ForumAnswer', forumAnswerSchema);
