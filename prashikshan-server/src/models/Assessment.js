const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    text: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOptionIndex: { type: Number, required: true },
    marks: { type: Number, default: 1 },
  },
  { _id: true }
);

const assessmentSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    moduleId: { type: Schema.Types.ObjectId }, // optional — ties assessment to a specific module
    title: { type: String, required: true },
    questions: [questionSchema],
    passingScore: { type: Number, default: 40 }, // percentage
    durationMinutes: { type: Number, default: 30 },
    maxAttempts: { type: Number, default: 3 },
    status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft', index: true },
    isLocked: { type: Boolean, default: false },
    lockedAt: Date,
    lockReason: String,
    endDate: Date,
  },
  { timestamps: true }
);

assessmentSchema.plugin(softDeletePlugin);

assessmentSchema.virtual('totalMarks').get(function totalMarks() {
  return this.questions.reduce((sum, q) => sum + q.marks, 0);
});
assessmentSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Assessment', assessmentSchema);