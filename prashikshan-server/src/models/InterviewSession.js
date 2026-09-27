const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * AI Interview Simulator session — a running back-and-forth of
 * question/answer/feedback rounds for a given role/topic, distinct from
 * the real recruiter Interview model (Phase 13), which schedules actual
 * human interviews against a job application.
 */
const roundSchema = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String }, // filled in once the student responds
    feedback: { type: String },
    score: { type: Number, min: 0, max: 10 },
  },
  { timestamps: { createdAt: 'askedAt', updatedAt: false }, _id: true }
);

const interviewSessionSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    targetRole: { type: String, required: true }, // e.g. "Frontend Developer Intern"
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    rounds: [roundSchema],
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress', index: true },
    overallScore: { type: Number, min: 0, max: 10 },
    summary: { type: String },
  },
  { timestamps: true }
);

interviewSessionSchema.plugin(softDeletePlugin);

module.exports = mongoose.models.InterviewSession || mongoose.model('InterviewSession', interviewSessionSchema);