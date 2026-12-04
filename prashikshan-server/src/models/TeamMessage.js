const mongoose = require('mongoose');

const teamMessageSchema = new mongoose.Schema(
  {
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProjectTeam',
      required: true,
      index: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      trim: true,
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
      default: '',
    },
    type: {
      type: String,
      enum: ['text', 'file', 'system'],
      default: 'text',
    },
    attachment: {
      name: String,
      url: String,
      size: Number,
      mimeType: String,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

teamMessageSchema.index({ team: 1, createdAt: 1 });

module.exports = mongoose.models.TeamMessage || mongoose.model('TeamMessage', teamMessageSchema);
