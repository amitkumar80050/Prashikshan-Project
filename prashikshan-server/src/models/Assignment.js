const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const assignmentSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', index: true },
    title: { type: String, required: true },
    description: { type: String },
    attachmentUrl: { type: String }, // reference material from the trainer
    maxMarks: { type: Number, default: 100 },
    dueDate: { type: Date, required: true, index: true },
    status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft', index: true },
    deadlineReminderSent: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

assignmentSchema.plugin(softDeletePlugin);

module.exports = mongoose.model('Assignment', assignmentSchema);