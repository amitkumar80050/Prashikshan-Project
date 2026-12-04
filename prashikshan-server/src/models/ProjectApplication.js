const mongoose = require('mongoose');

const projectApplicationSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    coverLetter: { type: String, trim: true, maxlength: 3000, default: '' },
    skills: [{ type: String, trim: true, maxlength: 60 }],
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'withdrawn'], default: 'pending', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

projectApplicationSchema.index({ projectId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.models.ProjectApplication || mongoose.model('ProjectApplication', projectApplicationSchema);
