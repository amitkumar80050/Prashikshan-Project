const Meeting = require('../../models/Meeting');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const User = require('../../models/User');
const Batch = require('../../models/Batch');
const Student = require('../../models/Student');

exports.schedule = async (hostId, { title, participantIds = [], scheduledAt, durationMinutes, notes, batchId }) => {
  let resolvedParticipantIds = participantIds;
  if (batchId) {
    const batch = await Batch.findOne({ _id: batchId, trainerId: hostId });
    if (!batch) throw ApiError.notFound('Batch not found');
    const students = await Student.find({ _id: { $in: batch.studentIds } }).select('user');
    resolvedParticipantIds = students.map((student) => student.user.toString());
  }
  const meeting = await Meeting.create({
    title,
    host: hostId,
    participants: resolvedParticipantIds,
    batchId,
    scheduledAt,
    durationMinutes,
    notes,
  });

  const participants = await User.find({ _id: { $in: resolvedParticipantIds } });
  await Promise.all(
    participants.map((p) =>
      notificationService.create({
        recipient: p._id,
        type: 'meeting_invite',
        title: `Meeting invite: ${title}`,
        body: `Scheduled for ${new Date(scheduledAt).toLocaleString()}`,
        link: `/meetings/${meeting._id}`,
        sendEmailToo: true,
        recipientEmail: p.email,
        recipientName: p.firstName,
      })
    )
  );

  return meeting;
};

exports.listMine = async (userId) => {
  return Meeting.find({ $or: [{ host: userId }, { participants: userId }] })
    .populate('host', 'firstName lastName')
    .populate('participants', 'firstName lastName')
    .sort({ scheduledAt: -1 });
};

exports.getById = async (id, userId) => {
  const meeting = await Meeting.findOne({ _id: id, $or: [{ host: userId }, { participants: userId }] })
    .populate('host', 'firstName lastName')
    .populate('participants', 'firstName lastName');
  if (!meeting) throw ApiError.notFound('Meeting not found');
  return meeting;
};

exports.cancel = async (id, userId) => {
  const meeting = await Meeting.findOne({ _id: id, host: userId });
  if (!meeting) throw ApiError.notFound('Meeting not found or you are not the host');
  meeting.status = 'cancelled';
  await meeting.save();
  return meeting;
};

exports.markOngoing = async (id, userId) => {
  const meeting = await Meeting.findOne({ _id: id, host: userId });
  if (!meeting) throw ApiError.notFound('Meeting not found or you are not the host');
  meeting.status = 'ongoing';
  await meeting.save();
  return meeting;
};

exports.markCompleted = async (id, userId) => {
  const meeting = await Meeting.findOne({ _id: id, host: userId });
  if (!meeting) throw ApiError.notFound('Meeting not found or you are not the host');
  meeting.status = 'completed';
  await meeting.save();
  return meeting;
};