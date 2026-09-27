const BatchAttendance = require('../../models/BatchAttendance');
const ApiError = require('../../shared/ApiError');

exports.markAttendance = async (payload, markedBy) => {
  // Upsert: re-marking the same batch+date overwrites that day's sheet
  // rather than creating a duplicate, since the unique index enforces one-per-day.
  const attendance = await BatchAttendance.findOneAndUpdate(
    { batchId: payload.batchId, date: payload.date },
    { records: payload.records, markedBy },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return attendance;
};

exports.getAttendanceForDate = async (batchId, date) => {
  const attendance = await BatchAttendance.findOne({ batchId, date });
  if (!attendance) throw ApiError.notFound('No attendance recorded for this date');
  return attendance;
};

exports.getAttendanceSummaryForStudent = async (batchId, studentId) => {
  const sheets = await BatchAttendance.find({ batchId, 'records.studentId': studentId });
  const total = sheets.length;
  const present = sheets.filter((sheet) =>
    sheet.records.some((r) => r.studentId.toString() === studentId && r.status === 'present')
  ).length;

  return {
    totalSessions: total,
    presentCount: present,
    attendancePercent: total ? Math.round((present / total) * 100) : 0,
  };
};

exports.listForBatch = (batchId) => BatchAttendance.find({ batchId }).sort('-date');