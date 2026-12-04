const BatchAttendance = require('../../models/BatchAttendance');
const Batch = require('../../models/Batch');
const ApiError = require('../../shared/ApiError');

function utcDay(date) {
  const value = new Date(date);
  return new Date(Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate()));
}

async function findOwnedBatch(batchId, user) {
  const filter = user.role === 'trainer' ? { _id: batchId, trainerId: user.id } : { _id: batchId };
  const batch = await Batch.findOne(filter);
  if (!batch) throw ApiError.notFound('Batch not found');
  return batch;
}

exports.markAttendance = async (payload, markedBy, user) => {
  if (utcDay(payload.date) > utcDay(new Date())) {
    throw ApiError.badRequest('Attendance cannot be recorded for a future date');
  }
  const batch = await findOwnedBatch(payload.batchId, user);
  const submittedIds = payload.records.map((record) => record.studentId.toString());
  if (new Set(submittedIds).size !== submittedIds.length) {
    throw ApiError.badRequest('A student can only have one attendance status per session');
  }
  const enrolledIds = batch.studentIds.map((studentId) => studentId.toString());
  if (
    submittedIds.length !== enrolledIds.length ||
    submittedIds.some((studentId) => !enrolledIds.includes(studentId))
  ) {
    throw ApiError.badRequest('Attendance must include each enrolled student exactly once');
  }
  const date = utcDay(payload.date);
  const attendance = await BatchAttendance.findOneAndUpdate(
    { batchId: batch._id, date },
    { records: payload.records, markedBy },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return attendance;
};

exports.getAttendanceForDate = async (batchId, date, user) => {
  const batch = await findOwnedBatch(batchId, user);
  const attendance = await BatchAttendance.findOne({ batchId: batch._id, date: utcDay(date) });
  if (!attendance) throw ApiError.notFound('No attendance recorded for this date');
  return attendance;
};

exports.getAttendanceSummaryForStudent = async (batchId, studentId, user) => {
  const batch = await findOwnedBatch(batchId, user);
  if (user.role === 'student' && !batch.studentIds.some((id) => id.toString() === studentId)) {
    throw ApiError.notFound('Student not found in this batch');
  }
  const sheets = await BatchAttendance.find({ batchId: batch._id, 'records.studentId': studentId });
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

exports.listForBatch = async (batchId, user) => {
  const batch = await findOwnedBatch(batchId, user);
  return BatchAttendance.find({ batchId: batch._id }).sort('-date');
};