const mongoose = require('mongoose');

const forumThreadSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['general', 'academics', 'internships', 'placements', 'projects', 'announcements'], default: 'general' },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College' }, // null = platform-wide
    tags: [String],
    isPinned: { type: Boolean, default: false },
    isLocked: { type: Boolean, default: false },
    postCount: { type: Number, default: 0 },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

forumThreadSchema.index({ college: 1, category: 1, isPinned: -1, lastActivityAt: -1 });

module.exports = mongoose.models.ForumThread || mongoose.model('ForumThread', forumThreadSchema);