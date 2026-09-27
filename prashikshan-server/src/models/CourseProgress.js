const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

/**
 * One document per (student, course). Tracks which videos are watched,
 * a computed completion percentage, and rolls up assessment/assignment
 * completion so the learning dashboard doesn't have to re-query three
 * collections on every page load.
 */
const courseProgressSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },

    completedVideoIds: [{ type: Schema.Types.ObjectId }],
    percentComplete: { type: Number, default: 0, min: 0, max: 100 },

    assessmentsPassed: [{ type: Schema.Types.ObjectId, ref: 'Assessment' }],
    assignmentsSubmitted: [{ type: Schema.Types.ObjectId, ref: 'Assignment' }],

    lastAccessedAt: { type: Date, default: Date.now },
    completedAt: { type: Date }, // set once percentComplete reaches 100
  },
  { timestamps: true }
);

courseProgressSchema.plugin(softDeletePlugin);
courseProgressSchema.index({ studentId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('CourseProgress', courseProgressSchema);