const MentorAssignment = require('../../models/MentorAssignment');
const MentorshipSession = require('../../models/MentorshipSession');
const ProjectReview = require('../../models/ProjectReview');
const Project = require('../../models/Project');
const MentorFeedback = require('../../models/MentorFeedback');
const Webinar = require('../../models/Webinar');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');

// --- Dashboard ---

exports.getDashboardSummary = async (mentorId) => {
  const [totalMentees, upcomingSessions, activeProjects, sessions] = await Promise.all([
    MentorAssignment.countDocuments({ mentor: mentorId, status: 'active' }),
    MentorshipSession.countDocuments({ mentor: mentorId, status: 'scheduled', scheduledAt: { $gte: new Date() } }),
    Project.countDocuments({ mentor: mentorId, status: { $in: ['in_progress', 'submitted'] } }),
    MentorshipSession.find({ mentor: mentorId, status: 'completed', rating: { $exists: true } }),
  ]);

  const rating = sessions.length > 0 ? sessions.reduce((sum, s) => sum + s.rating, 0) / sessions.length : null;

  return { totalMentees, upcomingSessions, activeProjects, rating };
};

// --- Mentees ---

exports.getMyMentees = async (mentorId) => {
  const assignments = await MentorAssignment.find({ mentor: mentorId, status: 'active' }).populate(
    'mentee',
    'firstName lastName email profile.avatar'
  );
  return assignments.map((a) => ({ assignmentId: a._id, ...a.mentee.toObject() }));
};

exports.assignMentee = async (mentorId, menteeId, assignedBy) => {
  const existing = await MentorAssignment.findOne({ mentor: mentorId, mentee: menteeId });
  if (existing) throw ApiError.conflict('This mentee is already assigned to this mentor');

  const assignment = await MentorAssignment.create({ mentor: mentorId, mentee: menteeId, assignedBy });

  await notificationService.create({
    recipient: menteeId,
    type: 'mentorship',
    title: 'You have been assigned a mentor',
    link: '/student/profile',
  });

  return assignment;
};

exports.endMenteeAssignment = async (mentorId, assignmentId) => {
  const assignment = await MentorAssignment.findOne({ _id: assignmentId, mentor: mentorId });
  if (!assignment) throw ApiError.notFound('Assignment not found');
  assignment.status = 'ended';
  await assignment.save();
  return assignment;
};

// --- Sessions ---

exports.getMySessions = async (mentorId, { status }) => {
  const query = { mentor: mentorId };
  if (status) query.status = status;
  return MentorshipSession.find(query).populate('mentee', 'firstName lastName').sort({ scheduledAt: -1 });
};

exports.scheduleSession = async (mentorId, { menteeId, scheduledAt, durationMinutes, agenda }) => {
  const assignment = await MentorAssignment.findOne({ mentor: mentorId, mentee: menteeId, status: 'active' });
  if (!assignment) throw ApiError.badRequest('This mentee is not assigned to you');

  const session = await MentorshipSession.create({ mentor: mentorId, mentee: menteeId, scheduledAt, durationMinutes, agenda });

  await notificationService.create({
    recipient: menteeId,
    type: 'mentorship',
    title: 'New mentorship session scheduled',
    body: new Date(scheduledAt).toLocaleString(),
    sendEmailToo: true,
  });

  return session;
};

exports.completeSession = async (mentorId, sessionId, { notes }) => {
  const session = await MentorshipSession.findOne({ _id: sessionId, mentor: mentorId });
  if (!session) throw ApiError.notFound('Session not found');

  session.status = 'completed';
  session.notes = notes;
  await session.save();
  return session;
};

exports.cancelSession = async (mentorId, sessionId) => {
  const session = await MentorshipSession.findOne({ _id: sessionId, mentor: mentorId });
  if (!session) throw ApiError.notFound('Session not found');

  session.status = 'cancelled';
  await session.save();
  return session;
};

// --- Project reviews ---

exports.getMyProjects = async (mentorId) => {
  return Project.find({ mentor: mentorId }).populate('owner', 'firstName lastName').sort({ createdAt: -1 });
};

exports.reviewProject = async (mentorId, projectId, { rating, comments, suggestedImprovements }) => {
  const project = await Project.findOne({ _id: projectId, mentor: mentorId });
  if (!project) throw ApiError.notFound('Project not found or not assigned to you');

  const review = await ProjectReview.create({ project: projectId, reviewer: mentorId, rating, comments, suggestedImprovements });

  project.status = 'reviewed';
  await project.save();

  await notificationService.create({
    recipient: project.owner,
    type: 'mentorship',
    title: 'Your project was reviewed',
    body: comments.slice(0, 100),
    link: `/projects/${projectId}`,
  });

  return review;
};

exports.getProjectReviews = async (projectId) => {
  return ProjectReview.find({ project: projectId }).populate('reviewer', 'firstName lastName').sort({ createdAt: -1 });
};

// --- Feedback ---

exports.giveFeedback = async (mentorId, { menteeId, category, content }) => {
  const assignment = await MentorAssignment.findOne({ mentor: mentorId, mentee: menteeId, status: 'active' });
  if (!assignment) throw ApiError.badRequest('This mentee is not assigned to you');

  const feedback = await MentorFeedback.create({ mentor: mentorId, mentee: menteeId, category, content });

  await notificationService.create({
    recipient: menteeId,
    type: 'mentorship',
    title: 'New feedback from your mentor',
    body: content.slice(0, 100),
  });

  return feedback;
};

exports.getMyGivenFeedback = async (mentorId, { menteeId }) => {
  const query = { mentor: mentorId };
  if (menteeId) query.mentee = menteeId;
  return MentorFeedback.find(query).populate('mentee', 'firstName lastName').sort({ createdAt: -1 });
};

// --- Webinars ---

exports.scheduleWebinar = async (mentorId, payload) => {
  return Webinar.create({ ...payload, host: mentorId });
};

exports.getMyWebinars = async (mentorId) => {
  return Webinar.find({ host: mentorId }).sort({ scheduledAt: -1 });
};