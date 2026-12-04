const MentorshipSession = require('../models/MentorshipSession');
const notificationService = require('../modules/notifications/notification.service');
const logger = require('../config/logger');

const MINUTE = 60 * 1000;

async function sendDueReminders() {
  const now = new Date();
  const until24h = new Date(now.getTime() + 24 * 60 * MINUTE);
  const until1h = new Date(now.getTime() + 60 * MINUTE);
  const sessions = await MentorshipSession.find({ status: 'scheduled', scheduledAt: { $gt: now, $lte: until24h } }).select('_id mentor mentee scheduledAt reminder24hSent reminder1hSent');

  for (const session of sessions) {
    const isOneHour = session.scheduledAt <= until1h;
    const field = isOneHour ? 'reminder1hSent' : 'reminder24hSent';
    if (session[field]) continue;
    const claimed = await MentorshipSession.findOneAndUpdate({ _id: session._id, status: 'scheduled', [field]: { $ne: true } }, { $set: { [field]: true } }, { new: false });
    if (!claimed) continue;
    const label = isOneHour ? 'in about one hour' : 'within the next 24 hours';
    const body = `Your mentorship session is scheduled ${label} (${session.scheduledAt.toLocaleString()}).`;
    try {
      await Promise.all([session.mentor, session.mentee].map((recipient) => notificationService.create({ recipient, type: 'mentorship', title: 'Upcoming mentorship session', body })));
    } catch (error) {
      await MentorshipSession.updateOne({ _id: session._id }, { $set: { [field]: false } });
      throw error;
    }
  }
}

function startMentorshipReminders() {
  const run = () => sendDueReminders().catch((error) => logger.error(`Mentorship reminder job failed: ${error.stack || error.message}`));
  run();
  const timer = setInterval(run, MINUTE);
  timer.unref();
  return () => clearInterval(timer);
}

module.exports = startMentorshipReminders;
