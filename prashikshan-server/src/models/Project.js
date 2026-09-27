const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }, // student who owns it
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    repoUrl: String,
    status: { type: String, enum: ['in_progress', 'submitted', 'reviewed', 'completed'], default: 'in_progress' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema);