const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const batchSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    name: { type: String, required: true },
    trainerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    studentIds: [{ type: Schema.Types.ObjectId, ref: 'Student' }],
    startDate: { type: Date },
    endDate: { type: Date },
    status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming', index: true },
  },
  { timestamps: true }
);

batchSchema.plugin(softDeletePlugin);
batchSchema.index({ courseId: 1, status: 1 });

module.exports = mongoose.model('Batch', batchSchema);