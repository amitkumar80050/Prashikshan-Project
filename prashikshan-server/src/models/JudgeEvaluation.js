const mongoose = require('mongoose');

const scoreItemSchema = new mongoose.Schema(
  {
    criterionName: { type: String, required: true },
    score: { type: Number, required: true, min: 0 },
    maxScore: { type: Number, default: 10 },
    weight: { type: Number, default: 25 },
  },
  { _id: false }
);

const judgeEvaluationSchema = new mongoose.Schema(
  {
    hackathon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hackathon',
      required: true,
      index: true,
    },
    submission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HackathonSubmission',
      required: true,
      index: true,
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HackathonTeam',
      required: true,
      index: true,
    },
    judge: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    scores: [scoreItemSchema],
    totalScore: { type: Number, required: true },
    feedback: { type: String, trim: true },
    strengths: { type: String, trim: true },
    areasOfImprovement: { type: String, trim: true },
    isFinalized: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// One evaluation per judge per submission
judgeEvaluationSchema.index({ submission: 1, judge: 1 }, { unique: true });

module.exports =
  mongoose.models.JudgeEvaluation ||
  mongoose.model('JudgeEvaluation', judgeEvaluationSchema);
