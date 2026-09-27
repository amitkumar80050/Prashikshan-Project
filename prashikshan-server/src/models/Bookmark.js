const mongoose = require('mongoose');

const bookmarkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    targetType: {
      type: String,
      enum: ['Internship', 'Job', 'Company', 'College', 'ForumThread', 'User'], // 'User' covers bookmarking a mentor
      required: true,
    },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetType' },
  },
  { timestamps: true }
);

bookmarkSchema.index({ user: 1, targetType: 1, targetId: 1 }, { unique: true });
bookmarkSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.models.Bookmark || mongoose.model('Bookmark', bookmarkSchema);