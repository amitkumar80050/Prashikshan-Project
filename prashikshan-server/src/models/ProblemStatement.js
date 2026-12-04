const mongoose = require('mongoose');

const problemStatementSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: true,
      index: true,
    },
    track: {
      type: String,
      required: true,
      trim: true,
      default: 'Open Innovation',
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'intermediate',
    },
    resources: [
      {
        label: { type: String, trim: true },
        url: { type: String, trim: true },
      },
    ],
    expectedDeliverables: [{ type: String, trim: true }],
    maxTeams: { type: Number, default: 0 }, // 0 = unlimited
    selectedCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.ProblemStatement ||
  mongoose.model('ProblemStatement', problemStatementSchema);
