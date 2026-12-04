const mongoose = require('mongoose');

const recentSearchSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    query: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    type: {
      type: String,
      default: 'all',
    },
  },
  { timestamps: true }
);

recentSearchSchema.index({ user: 1, query: 1 }, { unique: true });
recentSearchSchema.index({ user: 1, updatedAt: -1 });

module.exports =
  mongoose.models.RecentSearch || mongoose.model('RecentSearch', recentSearchSchema);
