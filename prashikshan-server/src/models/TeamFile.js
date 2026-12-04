const mongoose = require('mongoose');

const teamFileSchema = new mongoose.Schema(
  {
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProjectTeam',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
      maxlength: [255, 'Filename cannot exceed 255 characters'],
    },
    url: {
      type: String,
      required: [true, 'File URL is required'],
    },
    size: {
      type: Number,
      required: true,
      default: 0,
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['document', 'image', 'code', 'archive', 'general'],
      default: 'general',
    },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

teamFileSchema.index({ team: 1, createdAt: -1 });

module.exports = mongoose.models.TeamFile || mongoose.model('TeamFile', teamFileSchema);
