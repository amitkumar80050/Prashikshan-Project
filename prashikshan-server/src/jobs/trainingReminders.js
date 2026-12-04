const Assignment = require('../models/Assignment');
const Batch = require('../models/Batch');
const Meeting = require('../models/Meeting');
const Student = require('../models/Student');
const notificationService = require('../modules/notifications/notification.service');
const logger = require('../config/logger');

const MINUTE = 60 * 1000;

async function notifyUsers(userIds, type, title, body, link) {
  await Promise.all([...new Set(userIds.map(String))].map((recipient) =>
    notificationService.create({ recipient, type, title, body, link })
  ));
}

async function remindForMeeting(meeting, untilOneHour) {
  const oneHour = meeting.scheduledAt <= untilOneHour;
  const field = oneHour ? 'reminder1hSent' : 'reminder24hSent';
  if (meeting[field]) return;
  const claim = await Meeting.findOneAndUpdate(
    { _id: meeting._id, status: 'scheduled', [field]: { $ne: true } },
    { $set: { [field]: true } },
    { new: false }
  );
  if (!claim) return;
  try {
    await notifyUsers(
      meeting.participants,
      'class_reminder',
      'Upcoming live class',
      `${meeting.title} starts ${oneHour ? 'in about one hour' : 'within the next 24 hours'} (${meeting.scheduledAt.toLocaleString()}).`,
      '/calendar'
    );
  } catch (error) {
    await Meeting.updateOne({ _id: meeting._id }, { $set: { [field]: false } });
    throw error;
  }
}

async function remindForAssignment(assignment) {
  const claim = await Assignment.findOneAndUpdate(
    { _id: assignment._id, status: 'published', deadlineReminderSent: { $ne: true } },
    { $set: { deadlineReminderSent: true } },
    { new: false }
  );
  if (!claim) return;
  try {
    const batches = assignment.batchId
      ? await Batch.find({ _id: assignment.batchId }).select('studentIds')
      : await Batch.find({ courseId: assignment.courseId }).select('studentIds');
    const students = await Student.find({ _id: { $in: batches.flatMap((batch) => batch.studentIds) } }).select('user');
    await notifyUsers(
      students.map((student) => student.user),
      'assignment_deadline',
      'Assignment deadline approaching',
      `${assignment.title} is due ${assignment.dueDate.toLocaleString()}.`,
      '/learning'
    );
  } catch (error) {
    await Assignment.updateOne({ _id: assignment._id }, { $set: { deadlineReminderSent: false } });
    throw error;
  }
}

async function sendTrainingReminders() {
  const now = new Date();
  const until24h = new Date(now.getTime() + 24 * MINUTE * 60);
  const until1h = new Date(now.getTime() + MINUTE * 60);
  const [meetings, assignments] = await Promise.all([
    Meeting.find({ status: 'scheduled', scheduledAt: { $gt: now, $lte: until24h } })
      .select('_id title participants scheduledAt reminder24hSent reminder1hSent'),
    Assignment.find({
      status: 'published',
      dueDate: { $gt: now, $lte: until24h },
      deadlineReminderSent: { $ne: true },
    }).select('_id title courseId batchId dueDate deadlineReminderSent'),
  ]);
  for (const meeting of meetings) await remindForMeeting(meeting, until1h);
  for (const assignment of assignments) await remindForAssignment(assignment);
}

function startTrainingReminders() {
  const run = () => sendTrainingReminders().catch((error) => {
    logger.error(`Training reminder job failed: ${error.stack || error.message}`);
  });
  run();
  const timer = setInterval(run, MINUTE);
  timer.unref();
  return () => clearInterval(timer);
}

module.exports = startTrainingReminders;
