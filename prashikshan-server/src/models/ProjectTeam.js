const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: {
      type: String,
      enum: ['leader', 'member', 'mentor', 'viewer'],
      default: 'member',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const projectTeamSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Team name is required'],
      trim: true,
      maxlength: [100, 'Team name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
      index: true,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'College',
      default: null,
      index: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: [memberSchema],
    tags: [{ type: String, trim: true, maxlength: 40 }],
    status: {
      type: String,
      enum: ['active', 'archived', 'completed'],
      default: 'active',
      index: true,
    },
    avatar: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Indexes for fast lookup
projectTeamSchema.index({ 'members.user': 1 });
projectTeamSchema.index({ createdAt: -1 });


// Helper to check if a user is a member or leader
projectTeamSchema.methods.isMember = function (userId) {
  if (!userId) return false;
  const uid = userId.toString();
  if (this.leader?.toString() === uid) return true;
  return this.members.some((m) => m.user?.toString() === uid);
};

// Helper to get role of a user
projectTeamSchema.methods.getUserRole = function (userId) {
  if (!userId) return null;
  const uid = userId.toString();
  if (this.leader?.toString() === uid) return 'leader';
  const found = this.members.find((m) => m.user?.toString() === uid);
  return found ? found.role : null;
};

module.exports = mongoose.models.ProjectTeam || mongoose.model('ProjectTeam', projectTeamSchema);
