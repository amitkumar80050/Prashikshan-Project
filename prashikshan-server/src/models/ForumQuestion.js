const mongoose = require('mongoose');

const forumQuestionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
    body: { type: String, required: true, minlength: 15 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: {
      type: String,
      enum: ['general', 'academics', 'internships', 'placements', 'projects', 'career', 'tech_talk', 'announcements'],
      default: 'general',
      index: true,
    },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College', default: null },
    tags: [{ type: String, trim: true, lowercase: true }],
    viewsCount: { type: Number, default: 0 },
    votesCount: { type: Number, default: 0 }, // net score
    upvotesCount: { type: Number, default: 0 },
    downvotesCount: { type: Number, default: 0 },
    answersCount: { type: Number, default: 0 },
    acceptedAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumAnswer', default: null },
    isPinned: { type: Boolean, default: false },
    isClosed: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['active', 'hidden', 'deleted'],
      default: 'active',
      index: true,
    },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

forumQuestionSchema.index({ tags: 1 });
forumQuestionSchema.index({ status: 1, isPinned: -1, createdAt: -1 });
forumQuestionSchema.index({ status: 1, votesCount: -1 });
forumQuestionSchema.index({ status: 1, lastActivityAt: -1 });

module.exports = mongoose.models.ForumQuestion || mongoose.model('ForumQuestion', forumQuestionSchema);
