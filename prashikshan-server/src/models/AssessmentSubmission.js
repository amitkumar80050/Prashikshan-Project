const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const answerSchema = new Schema(
  { questionId: { type: Schema.Types.ObjectId, required: true }, selectedOptionIndex: { type: Number } },
  { _id: false }
);

const assessmentSubmissionSchema = new Schema(
  {
    assessmentId: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true, index: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    attemptNumber: { type: Number, required: true },
    answers: [answerSchema],
    score: { type: Number }, // percentage
    marksObtained: { type: Number },
    passed: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

assessmentSubmissionSchema.plugin(softDeletePlugin);
assessmentSubmissionSchema.index({ assessmentId: 1, studentId: 1, attemptNumber: 1 }, { unique: true });

module.exports = mongoose.model('AssessmentSubmission', assessmentSubmissionSchema);