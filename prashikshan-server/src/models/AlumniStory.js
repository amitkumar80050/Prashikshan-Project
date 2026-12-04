const mongoose = require('mongoose');

const alumniStorySchema = new mongoose.Schema(
  {
    alumni: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    alumniProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AlumniProfile',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    content: {
      type: String,
      required: true,
    },
    coverImage: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: ['Career Growth', 'Interview Tips'],
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isPublished: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

alumniStorySchema.index({ createdAt: -1 });

module.exports =
  mongoose.models.AlumniStory || mongoose.model('AlumniStory', alumniStorySchema);
