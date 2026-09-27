const mongoose = require('mongoose');

const internshipAttendanceSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'InternshipApplication', required: true, index: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['present', 'absent', 'half_day', 'leave'], required: true },
    remarks: String,
    markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

internshipAttendanceSchema.index({ application: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.InternshipAttendance || mongoose.model('InternshipAttendance', internshipAttendanceSchema);