const mongoose = require('mongoose');
const softDeletePlugin = require('./plugins/softDelete.plugin');

const { Schema } = mongoose;

const attendanceRecordSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    status: { type: String, enum: ['present', 'absent', 'late', 'excused'], required: true },
  },
  { _id: false }
);

const batchAttendanceSchema = new Schema(
  {
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    date: { type: Date, required: true, index: true },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    records: [attendanceRecordSchema],
  },
  { timestamps: true }
);

batchAttendanceSchema.plugin(softDeletePlugin);
batchAttendanceSchema.index({ batchId: 1, date: 1 }, { unique: true }); // one attendance sheet per batch per day

module.exports = mongoose.model('BatchAttendance', batchAttendanceSchema);