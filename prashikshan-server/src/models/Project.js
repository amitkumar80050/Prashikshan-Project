const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    byUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: String,
    resourceType: String,
    filename: { type: String, required: true, trim: true, maxlength: 255 },
    mimeType: String,
    size: Number,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 4000 },
    status: { type: String, enum: ['todo', 'in_progress', 'review', 'done'], default: 'todo' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    dueDate: Date,
    order: { type: Number, default: 0, min: 0 },
    comments: [commentSchema],
    attachments: [attachmentSchema],
  },
  { timestamps: true }
);

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, maxlength: 2000 },
    dueDate: Date,
    status: { type: String, enum: ['pending', 'in_progress', 'done'], default: 'pending' },
    completedAt: Date,
  },
  { timestamps: true }
);

const statusChangeSchema = new mongoose.Schema(
  {
    from: String,
    to: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    changedAt: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const evaluationSchema = new mongoose.Schema(
  {
    score: { type: Number, min: 0, max: 100, required: true },
    feedback: { type: String, trim: true, maxlength: 5000 },
    strengths: [{ type: String, trim: true, maxlength: 200 }],
    improvements: [{ type: String, trim: true, maxlength: 200 }],
    evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, required: true, trim: true, maxlength: 10000 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', index: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', index: true },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    teamMemberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    skills: [{ type: String, trim: true, maxlength: 60 }],
    durationWeeks: { type: Number, min: 1, max: 104 },
    teamSize: { type: Number, min: 1, max: 50, default: 5 },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'intermediate' },
    startDate: Date,
    deadline: Date,
    category: { type: String, trim: true, maxlength: 80 },
    status: {
      type: String,
      enum: ['draft', 'open', 'in_progress', 'review', 'completed', 'on_hold', 'cancelled', 'submitted', 'reviewed'],
      default: 'open',
      index: true,
    },
    statusHistory: [statusChangeSchema],
    githubRepoUrl: { type: String, trim: true, maxlength: 500 },
    githubOwner: String,
    githubRepo: String,
    repoUrl: String,
    tasks: [taskSchema],
    milestones: [milestoneSchema],
    files: [attachmentSchema],
    evaluation: evaluationSchema,
    progress: { type: Number, min: 0, max: 100, default: 0 },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, optimisticConcurrency: true }
);

projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ companyId: 1, status: 1 });
projectSchema.index({ collegeId: 1, status: 1 });

module.exports = mongoose.models.Project || mongoose.model('Project', projectSchema);
