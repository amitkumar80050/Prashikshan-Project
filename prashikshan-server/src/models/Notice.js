const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRoles: {
      type: [String],
      default: ['student'], // who sees this notice; e.g. ['student', 'mentor']
    },
    isPinned: { type: Boolean, default: false },
    expiresAt: Date,
  },
  { timestamps: true }
);

noticeSchema.index({ college: 1, createdAt: -1 });
noticeSchema.index({ college: 1, isPinned: -1, createdAt: -1 });

module.exports = mongoose.models.Notice || mongoose.model('Notice', noticeSchema);