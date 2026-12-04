const mongoose = require('mongoose');
const crypto = require('crypto');

const teamMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: { type: String, default: 'Member', trim: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const hackathonTeamSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    leader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: [teamMemberSchema],
    inviteCode: {
      type: String,
      trim: true,
      index: true,
    },
    problemStatement: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProblemStatement',
    },
    status: {
      type: String,
      enum: ['forming', 'registered', 'submitted', 'disqualified'],
      default: 'registered',
      index: true,
    },
  },
  { timestamps: true }
);

hackathonTeamSchema.pre('save', function preSave(next) {
  if (!this.inviteCode) {
    this.inviteCode = `HCK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }
  next();
});

// Enforce unique team name per hackathon
hackathonTeamSchema.index({ hackathon: 1, name: 1 }, { unique: true });

module.exports =
  mongoose.models.HackathonTeam ||
  mongoose.model('HackathonTeam', hackathonTeamSchema);
