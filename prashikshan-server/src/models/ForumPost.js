const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema(
  {
    thread: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumThread', required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    parentPost: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost' }, // for threaded replies
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

forumPostSchema.index({ thread: 1, createdAt: 1 });

module.exports = mongoose.models.ForumPost || mongoose.model('ForumPost', forumPostSchema);