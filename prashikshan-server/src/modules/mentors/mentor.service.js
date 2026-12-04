const MentorAssignment = require('../../models/MentorAssignment');
const MentorshipSession = require('../../models/MentorshipSession');
const ProjectReview = require('../../models/ProjectReview');
const Project = require('../../models/Project');
const MentorFeedback = require('../../models/MentorFeedback');
const Webinar = require('../../models/Webinar');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const Mentor = require('../../models/Mentor');
const MentorRequest = require('../../models/MentorRequest');
const Review = require('../../models/Review');
const User = require('../../models/User');

async function resolveMentor(id) {
  let mentor = await Mentor.findOne({ _id: id }).populate('user', 'firstName lastName profile email college company isActive');
  if (mentor) return mentor;
  mentor = await Mentor.findOne({ user: id }).populate('user', 'firstName lastName profile email college company isActive');
  return mentor;
}

exports.listMarketplace = async ({ search, expertise } = {}, viewer = {}) => {
  const filter = { isActive: true, isAvailable: true };
  if (viewer.college) filter.college = viewer.college;
  if (viewer.company) filter.company = viewer.company;
  if (expertise) filter.expertise = { $in: expertise.split(',').map((item) => item.trim()).filter(Boolean) };
  let profiles = await Mentor.find(filter).populate('user', 'firstName lastName profile college company mentorApproval isActive').sort({ rating: -1, totalReviews: -1 });
  profiles = profiles.filter((profile) => profile.user?.isActive && profile.user?.mentorApproval?.status !== 'rejected');
  if (search) {
    const term = search.toLowerCase();
    profiles = profiles.filter((profile) => `${profile.user?.firstName} ${profile.user?.lastName} ${profile.expertise?.join(' ')} ${profile.designation} ${profile.bio}`.toLowerCase().includes(term));
  }
  return profiles;
};

exports.getMyProfile = async (userId) => Mentor.findOne({ user: userId }).populate('user', 'firstName lastName email profile');

exports.saveMyProfile = async (userId, data) => {
  const User = require('../../models/User');
  const user = await User.findById(userId).select('college company');
  const allowed = [
    'designation',
    'department',
    'expertise',
    'bio',
    'experienceYears',
    'experience',
    'languages',
    'sessionPreferences',
    'linkedin',
    'maxStudentsCapacity',
    'availability',
    'blockedDates',
    'isAvailable',
  ];
  const update = Object.fromEntries(Object.entries(data).filter(([key]) => allowed.includes(key)));
  return Mentor.findOneAndUpdate({ user: userId }, { $set: { ...update, user: userId, college: user?.college, company: user?.company } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
};

exports.requestMentor = async (studentId, mentorId, { message, goals = [] }) => {
  if (studentId === mentorId) throw ApiError.badRequest('You cannot request yourself as a mentor');
  if (message && (typeof message !== 'string' || message.length > 1200)) throw ApiError.badRequest('Request message must be 1200 characters or fewer');
  if (!Array.isArray(goals) || goals.length > 10 || goals.some((goal) => typeof goal !== 'string' || goal.length > 120)) throw ApiError.badRequest('Goals must be a list of up to 10 short text items');
  const User = require('../../models/User');
  const [student, mentorUser] = await Promise.all([User.findOne({ _id: studentId, role: 'student', isActive: true }), User.findOne({ _id: mentorId, role: 'mentor', isActive: true })]);
  if (!student || !mentorUser) throw ApiError.notFound('Student or mentor account not found');
  const profile = await Mentor.findOne({ user: mentorId, isActive: true, isAvailable: true });
  if (!profile) throw ApiError.notFound('Mentor is unavailable');
  if (student.college && profile.college && student.college.toString() !== profile.college.toString()) throw ApiError.forbidden('This mentor is outside your college scope');
  if (student.company && profile.company && student.company.toString() !== profile.company.toString()) throw ApiError.forbidden('This mentor is outside your company scope');
  const current = await MentorRequest.findOne({ student: studentId, mentor: mentorId, status: { $in: ['pending', 'accepted'] } });
  if (current) throw ApiError.conflict('You already have an active request or mentorship with this mentor');
  const request = await MentorRequest.create({ student: studentId, mentor: mentorId, message, goals });
  await notificationService.create({ recipient: mentorId, type: 'mentorship', title: 'New mentorship request', body: message || 'A student would like your mentorship.', link: '/mentor/mentees' });
  return request;
};

exports.getRequests = async (userId, role) => MentorRequest.find(role === 'mentor' ? { mentor: userId } : { student: userId })
  .populate('student', 'firstName lastName email profile').populate('mentor', 'firstName lastName email profile').sort({ createdAt: -1 });

exports.respondToRequest = async (mentorId, requestId, status) => {
  if (!['accepted', 'declined'].includes(status)) throw ApiError.badRequest('status must be accepted or declined');
  const request = await MentorRequest.findOne({ _id: requestId, mentor: mentorId, status: 'pending' });
  if (!request) throw ApiError.notFound('Pending mentorship request not found');
  if (status === 'accepted') {
    const activeCount = await MentorAssignment.countDocuments({ mentor: mentorId, status: 'active' });
    const profile = await Mentor.findOne({ user: mentorId });
    if (profile && activeCount >= profile.maxStudentsCapacity) throw ApiError.conflict('Your mentee capacity is full');
    request.status = 'accepted';
    const assignment = await MentorAssignment.findOne({ mentor: mentorId, mentee: request.student });
    if (assignment?.status === 'active') throw ApiError.conflict('This student is already your mentee');
    if (assignment) { assignment.status = 'active'; await assignment.save(); }
    else await MentorAssignment.create({ mentor: mentorId, mentee: request.student, assignedBy: mentorId });
  } else request.status = 'declined';
  await request.save();
  await notificationService.create({ recipient: request.student, type: 'mentorship', title: `Mentorship request ${status}`, body: status === 'accepted' ? 'Your mentor accepted your request.' : 'Your mentor declined your request.' });
  return request;
};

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
  return assignments.filter((a) => a.mentee).map((a) => ({ ...a.mentee.toObject(), assignmentId: a._id, assignedAt: a.createdAt }));
};

exports.assignMentee = async (mentorId, menteeId, assignedBy) => {
  const User = require('../../models/User');
  const mentee = await User.findOne({ _id: menteeId, role: 'student', isActive: true });
  if (!mentee) throw ApiError.badRequest('A valid active student is required');
  const mentorProfile = await Mentor.findOne({ user: mentorId });
  const activeCount = await MentorAssignment.countDocuments({ mentor: mentorId, status: 'active' });
  if (mentorProfile && activeCount >= mentorProfile.maxStudentsCapacity) throw ApiError.conflict('Your mentee capacity is full');
  const existing = await MentorAssignment.findOne({ mentor: mentorId, mentee: menteeId });
  if (existing?.status === 'active') throw ApiError.conflict('This mentee is already assigned to this mentor');
  if (existing) { existing.status = 'active'; existing.assignedBy = assignedBy; await existing.save(); return existing; }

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

exports.getMySessions = async (userId, { status }, role = 'mentor') => {
  const query = { [role === 'mentor' ? 'mentor' : 'mentee']: userId };
  if (status) query.status = status;
  return MentorshipSession.find(query).populate('mentee', 'firstName lastName').populate('mentor', 'firstName lastName').sort({ scheduledAt: -1 });
};

exports.rateSession = async (menteeId, sessionId, { rating, feedback }) => {
  const session = await MentorshipSession.findOne({ _id: sessionId, mentee: menteeId });
  if (!session) throw ApiError.notFound('Session not found');
  if (session.status !== 'completed') throw ApiError.conflict('You can rate a session after it is completed');
  if (session.rating) throw ApiError.conflict('You have already rated this session');
  if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) throw ApiError.badRequest('Rating must be between 1 and 5');
  if (feedback && (typeof feedback !== 'string' || feedback.length > 1000)) throw ApiError.badRequest('Feedback must be 1000 characters or fewer');
  session.rating = Number(rating);
  session.menteeFeedback = feedback;
  await session.save();
  await notificationService.create({ recipient: session.mentor, type: 'mentorship', title: 'Your mentee shared session feedback', body: `Session rating: ${rating} / 5` });
  return session;
};

exports.scheduleSession = async (mentorId, { menteeId, scheduledAt, durationMinutes, agenda }) => {
  const assignment = await MentorAssignment.findOne({ mentor: mentorId, mentee: menteeId, status: 'active' });
  if (!assignment) throw ApiError.badRequest('This mentee is not assigned to you');

  const start = new Date(scheduledAt);
  const duration = Number(durationMinutes || 30);
  if (!Number.isFinite(duration) || duration < 15 || duration > 180) throw ApiError.badRequest('Session duration must be between 15 and 180 minutes');
  if (start <= new Date()) throw ApiError.badRequest('Session must be scheduled in the future');
  const end = new Date(start.getTime() + duration * 60000);
  const mentorProfile = await Mentor.findOne({ user: mentorId });
  if (mentorProfile?.availability?.length) {
    const timezone = mentorProfile.availability[0].timezone || 'Asia/Kolkata';
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(start);
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.find((part) => part.type === 'weekday')?.value);
    const minuteOfDay = Number(parts.find((part) => part.type === 'hour')?.value) * 60 + Number(parts.find((part) => part.type === 'minute')?.value);
    const durationEnd = minuteOfDay + duration;
    const withinWindow = mentorProfile.availability.some((slot) => slot.dayOfWeek === weekday && minuteOfDay >= Number(slot.startTime.slice(0, 2)) * 60 + Number(slot.startTime.slice(3)) && durationEnd <= Number(slot.endTime.slice(0, 2)) * 60 + Number(slot.endTime.slice(3)));
    if (!withinWindow) throw ApiError.badRequest('This session is outside the mentor’s published availability');
  }
  const overlap = await MentorshipSession.findOne({ status: 'scheduled', scheduledAt: { $lt: end }, $expr: { $gt: [{ $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] }, start] }, $or: [{ mentor: mentorId }, { mentee: menteeId }] });
  if (overlap) throw ApiError.conflict('This time conflicts with another scheduled session');
  const session = await MentorshipSession.create({ mentor: mentorId, mentee: menteeId, scheduledAt: start, durationMinutes: duration, agenda });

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
  if (session.status !== 'scheduled') throw ApiError.conflict('Only scheduled sessions can be completed');

  session.status = 'completed';
  session.notes = notes;
  await session.save();

  const mentorProfile = await Mentor.findOne({ user: mentorId });
  const mentorLink = mentorProfile ? `/mentors/${mentorProfile._id}` : `/mentors`;

  await notificationService.create({
    recipient: session.mentee,
    type: 'mentorship',
    title: 'Mentorship session completed',
    body: 'Your mentor saved session notes. Take a look at your progress.',
    link: mentorLink,
  });

  // Prompt mentee to review the session
  await notificationService.create({
    recipient: session.mentee,
    type: 'mentorship',
    title: 'Review prompt: Share feedback for your mentor',
    body: 'Your session has finished. Please rate your mentor and leave a review to help fellow students.',
    link: mentorLink,
  });

  return session;
};

exports.cancelSession = async (mentorId, sessionId) => {
  const session = await MentorshipSession.findOne({ _id: sessionId, mentor: mentorId });
  if (!session) throw ApiError.notFound('Session not found');
  if (session.status !== 'scheduled') throw ApiError.conflict('Only scheduled sessions can be cancelled');

  session.status = 'cancelled';
  await session.save();
  await notificationService.create({ recipient: session.mentee, type: 'mentorship', title: 'Mentorship session cancelled', body: `The session scheduled for ${session.scheduledAt.toLocaleString()} was cancelled.` });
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

// --- Marketplace Profile, Direct Booking & Reviews ---

exports.getMentorById = async (mentorId) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor || !mentor.user || !mentor.user.isActive) {
    throw ApiError.notFound('Mentor profile not found or inactive');
  }
  const mentorUserId = mentor.user._id || mentor.user;
  const recentReviews = await Review.find({ mentorUser: mentorUserId, isApproved: true })
    .populate('reviewer', 'firstName lastName profile.avatar')
    .sort({ createdAt: -1 })
    .limit(6);

  return {
    ...mentor.toObject(),
    recentReviews,
  };
};

exports.bookSession = async (studentId, { mentorId, scheduledAt, durationMinutes = 30, agenda }) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor || !mentor.isActive || !mentor.isAvailable) {
    throw ApiError.notFound('Mentor is not available for booking');
  }
  const mentorUserId = mentor.user._id || mentor.user;
  if (String(studentId) === String(mentorUserId)) {
    throw ApiError.badRequest('You cannot book a mentorship session with yourself');
  }

  const start = new Date(scheduledAt);
  const duration = Number(durationMinutes || 30);
  if (!Number.isFinite(duration) || duration < 15 || duration > 180) {
    throw ApiError.badRequest('Session duration must be between 15 and 180 minutes');
  }
  if (start <= new Date()) {
    throw ApiError.badRequest('Session must be scheduled in the future');
  }
  const end = new Date(start.getTime() + duration * 60000);

  // Validate availability windows if defined
  if (mentor.availability?.length) {
    const timezone = mentor.availability[0].timezone || 'Asia/Kolkata';
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(start);
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.find((part) => part.type === 'weekday')?.value);
    const minuteOfDay = Number(parts.find((part) => part.type === 'hour')?.value) * 60 + Number(parts.find((part) => part.type === 'minute')?.value);
    const durationEnd = minuteOfDay + duration;
    const withinWindow = mentor.availability.some((slot) => slot.dayOfWeek === weekday && minuteOfDay >= Number(slot.startTime.slice(0, 2)) * 60 + Number(slot.startTime.slice(3)) && durationEnd <= Number(slot.endTime.slice(0, 2)) * 60 + Number(slot.endTime.slice(3)));
    if (!withinWindow) {
      throw ApiError.badRequest('This session time is outside the mentor’s published availability windows');
    }
  }

  // Prevent double booking / overlap
  const overlap = await MentorshipSession.findOne({
    status: 'scheduled',
    scheduledAt: { $lt: end },
    $expr: {
      $gt: [{ $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] }, start],
    },
    $or: [{ mentor: mentorUserId }, { mentee: studentId }],
  });
  if (overlap) {
    throw ApiError.conflict('This time conflicts with an existing scheduled session. Please choose another time slot.');
  }

  const session = await MentorshipSession.create({
    mentor: mentorUserId,
    mentee: studentId,
    scheduledAt: start,
    durationMinutes: duration,
    agenda: agenda || 'Mentorship session booked via marketplace',
    status: 'scheduled',
  });

  const student = await User.findById(studentId).select('firstName lastName');
  const studentName = student ? `${student.firstName} ${student.lastName}` : 'A mentee';

  await notificationService.create({
    recipient: mentorUserId,
    type: 'mentorship',
    title: 'New mentorship session booked',
    body: `${studentName} booked a ${duration}-minute session on ${start.toLocaleDateString()} at ${start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    link: '/mentor/sessions',
    sendEmailToo: true,
  });

  return session.populate([
    { path: 'mentor', select: 'firstName lastName email profile.avatar' },
    { path: 'mentee', select: 'firstName lastName email profile.avatar' },
  ]);
};

exports.createMentorReview = async (studentId, mentorId, { rating, comment, strengths = [] }) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor || !mentor.user) throw ApiError.notFound('Mentor not found');
  const mentorUserId = mentor.user._id || mentor.user;

  if (String(studentId) === String(mentorUserId)) {
    throw ApiError.badRequest('You cannot review yourself');
  }

  // Eligibility check: student must have completed a session, or had an accepted request or assignment
  const [completedSession, acceptedRequest, assignment] = await Promise.all([
    MentorshipSession.findOne({ mentor: mentorUserId, mentee: studentId, status: 'completed' }),
    MentorRequest.findOne({ mentor: mentorUserId, student: studentId, status: 'accepted' }),
    MentorAssignment.findOne({ mentor: mentorUserId, mentee: studentId }),
  ]);

  if (!completedSession && !acceptedRequest && !assignment) {
    throw ApiError.forbidden('Only students who have connected with or attended a session with this mentor are eligible to submit a review.');
  }

  // Prevent duplicate reviews
  const existingReview = await Review.findOne({
    targetType: 'mentor',
    mentorUser: mentorUserId,
    reviewer: studentId,
  });
  if (existingReview) {
    throw ApiError.conflict('You have already submitted a review for this mentor.');
  }

  const review = await Review.create({
    targetType: 'mentor',
    targetId: mentor._id,
    mentor: mentor._id,
    mentorUser: mentorUserId,
    reviewer: studentId,
    session: completedSession?._id,
    rating: Number(rating),
    comment: comment.trim(),
    strengths: Array.isArray(strengths) ? strengths : [],
    isApproved: true,
  });

  // Atomically update mentor rating & totalReviews
  const stats = await Review.aggregate([
    { $match: { mentorUser: mentorUserId, isApproved: true } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : Number(rating);
  const totalCount = stats.length > 0 ? stats[0].count : 1;

  mentor.rating = avgRating;
  mentor.totalReviews = totalCount;
  await mentor.save();

  await notificationService.create({
    recipient: mentorUserId,
    type: 'mentorship',
    title: 'New review received',
    body: `A mentee rated your guidance ${rating} / 5: "${comment.slice(0, 80)}"`,
    link: `/mentors/${mentor._id}`,
  });

  return review.populate('reviewer', 'firstName lastName profile.avatar');
};

exports.getMentorReviews = async (mentorId, { page = 1, limit = 10 } = {}) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor || !mentor.user) throw ApiError.notFound('Mentor not found');
  const mentorUserId = mentor.user._id || mentor.user;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

  const filter = { mentorUser: mentorUserId, isApproved: true };

  const [reviews, total, distribution] = await Promise.all([
    Review.find(filter)
      .populate('reviewer', 'firstName lastName profile.avatar')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: filter },
      { $group: { _id: '$rating', count: { $sum: 1 } } },
    ]),
  ]);

  const breakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  distribution.forEach((item) => {
    if (breakdown[item._id] !== undefined) breakdown[item._id] = item.count;
  });

  return {
    reviews,
    meta: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      averageRating: mentor.rating || 0,
      totalReviews: mentor.totalReviews || total,
      breakdown,
    },
  };
};

exports.checkReviewEligibility = async (studentId, mentorId) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor || !mentor.user) throw ApiError.notFound('Mentor not found');
  const mentorUserId = mentor.user._id || mentor.user;

  if (String(studentId) === String(mentorUserId)) {
    return { isEligible: false, reason: 'You cannot review yourself' };
  }

  const existingReview = await Review.findOne({
    targetType: 'mentor',
    mentorUser: mentorUserId,
    reviewer: studentId,
  });

  if (existingReview) {
    return {
      isEligible: false,
      hasReviewed: true,
      existingReview,
      reason: 'You have already submitted a review for this mentor',
    };
  }

  const [completedSession, acceptedRequest, assignment] = await Promise.all([
    MentorshipSession.findOne({ mentor: mentorUserId, mentee: studentId, status: 'completed' }),
    MentorRequest.findOne({ mentor: mentorUserId, student: studentId, status: 'accepted' }),
    MentorAssignment.findOne({ mentor: mentorUserId, mentee: studentId }),
  ]);

  if (!completedSession && !acceptedRequest && !assignment) {
    return {
      isEligible: false,
      hasReviewed: false,
      reason: 'Only students who have connected with or attended a session with this mentor are eligible to submit a review.',
    };
  }

  return {
    isEligible: true,
    hasReviewed: false,
  };
};

exports.moderateReview = async (reviewId, { isApproved }) => {
  const review = await Review.findById(reviewId);
  if (!review) throw ApiError.notFound('Review not found');

  review.isApproved = Boolean(isApproved);
  await review.save();

  // Recalculate mentor stats
  const mentor = (await Mentor.findById(review.mentor)) || (await Mentor.findOne({ user: review.mentorUser }));
  if (mentor) {
    const stats = await Review.aggregate([
      { $match: { mentorUser: review.mentorUser, isApproved: true } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);
    mentor.rating = stats.length > 0 ? Math.round(stats[0].avgRating * 10) / 10 : 0;
    mentor.totalReviews = stats.length > 0 ? stats[0].count : 0;
    await mentor.save();
  }

  return review;
};

exports.getAvailability = async (mentorId, { date } = {}) => {
  const mentor = await resolveMentor(mentorId);
  if (!mentor) throw ApiError.notFound('Mentor not found');

  const mentorUserId = mentor.user?._id || mentor.user;
  const targetDate = date ? new Date(`${date}T00:00:00`) : new Date();
  const dayOfWeek = targetDate.getDay();
  const dateStr = targetDate.toISOString().slice(0, 10);

  const isBlocked = (mentor.blockedDates || []).includes(dateStr);
  const dayWindows = isBlocked
    ? []
    : (mentor.availability || []).filter((slot) => Number(slot.dayOfWeek) === dayOfWeek);

  const duration = mentor.sessionPreferences?.defaultDuration || 30;
  const buffer = mentor.sessionPreferences?.bufferMinutes || 10;

  const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
  const dayEnd = new Date(dayStart.getTime() + 2 * 86400000);
  const bookedSessions = await MentorshipSession.find({
    mentor: mentorUserId,
    status: 'scheduled',
    scheduledAt: { $gte: dayStart, $lt: dayEnd },
  }).lean();

  const openSlots = [];
  for (const w of dayWindows) {
    const [sh, sm] = w.startTime.split(':').map(Number);
    const [eh, em] = w.endTime.split(':').map(Number);
    let cursor = sh * 60 + sm;
    const endMin = eh * 60 + em;
    while (cursor + duration <= endMin) {
      const hh = String(Math.floor(cursor / 60)).padStart(2, '0');
      const mm = String(cursor % 60).padStart(2, '0');
      const slotStart = new Date(`${dateStr}T${hh}:${mm}:00`);
      const slotEnd = new Date(slotStart.getTime() + duration * 60000);

      const conflicts = bookedSessions.some((s) => {
        const sStart = new Date(s.scheduledAt);
        const sEnd = new Date(sStart.getTime() + (s.durationMinutes || 30) * 60000);
        return slotStart < sEnd && slotEnd > sStart;
      });

      if (!conflicts && slotStart > new Date()) {
        openSlots.push({
          startTime: `${hh}:${mm}`,
          isoStart: slotStart.toISOString(),
          durationMinutes: duration,
        });
      }
      cursor += duration + buffer;
    }
  }

  return {
    mentorId: mentor._id,
    mentorUserId,
    timezone: mentor.availability?.[0]?.timezone || 'Asia/Kolkata',
    availability: mentor.availability || [],
    blockedDates: mentor.blockedDates || [],
    sessionPreferences: mentor.sessionPreferences || {},
    openSlots,
  };
};

exports.updateAvailability = async (mentorId, actorId, payload) => {
  const mentor = await resolveMentor(mentorId);
  const targetUserId = mentor ? String(mentor.user?._id || mentor.user) : String(actorId);
  if (targetUserId !== String(actorId)) {
    throw ApiError.forbidden('Mentors can only edit their own availability');
  }

  const update = {};
  if (Array.isArray(payload.availability)) update.availability = payload.availability;
  if (Array.isArray(payload.blockedDates)) update.blockedDates = payload.blockedDates;
  if (payload.sessionPreferences) update.sessionPreferences = payload.sessionPreferences;
  if (typeof payload.isAvailable === 'boolean') update.isAvailable = payload.isAvailable;

  return Mentor.findOneAndUpdate(
    { user: actorId },
    { $set: update },
    { new: true, runValidators: true }
  );
};

exports.rescheduleSession = async (actorId, sessionId, { scheduledAt, durationMinutes, agenda }) => {
  const session = await MentorshipSession.findById(sessionId);
  if (!session) throw ApiError.notFound('Session not found');

  const isParticipant =
    String(session.mentor) === String(actorId) || String(session.mentee) === String(actorId);
  if (!isParticipant) {
    throw ApiError.forbidden('Only session participants can reschedule this session');
  }
  if (session.status !== 'scheduled') {
    throw ApiError.conflict('Only scheduled sessions can be rescheduled');
  }

  const start = new Date(scheduledAt);
  const duration = Number(durationMinutes || session.durationMinutes || 30);
  if (Number.isNaN(start.getTime()) || start <= new Date()) {
    throw ApiError.badRequest('Rescheduled time must be a valid future date');
  }
  const end = new Date(start.getTime() + duration * 60000);

  const overlap = await MentorshipSession.findOne({
    _id: { $ne: session._id },
    status: 'scheduled',
    scheduledAt: { $lt: end },
    $expr: { $gt: [{ $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] }, start] },
    $or: [{ mentor: session.mentor }, { mentee: session.mentee }],
  });
  if (overlap) {
    throw ApiError.conflict('Double-booking conflict: this slot overlaps with another scheduled session');
  }

  session.scheduledAt = start;
  session.durationMinutes = duration;
  if (agenda !== undefined) session.agenda = agenda;
  await session.save();
  return session;
};

exports.listMentorshipTasks = async (actor, { menteeId } = {}) => {
  const MentorshipTask = require('../../models/MentorshipTask');
  const filter = actor.role === 'mentor' ? { mentor: actor.id } : { mentee: actor.id };
  if (menteeId) filter.mentee = menteeId;
  return MentorshipTask.find(filter)
    .populate('mentee', 'firstName lastName email')
    .populate('mentor', 'firstName lastName email')
    .sort({ createdAt: -1 })
    .lean();
};

exports.createMentorshipTask = async (mentorId, payload) => {
  const MentorshipTask = require('../../models/MentorshipTask');
  if (!payload.menteeId || !payload.title) {
    throw ApiError.badRequest('menteeId and title are required');
  }
  const task = await MentorshipTask.create({
    mentor: mentorId,
    mentee: payload.menteeId,
    title: payload.title,
    description: payload.description || '',
    category: payload.category || 'milestone',
    dueDate: payload.dueDate ? new Date(payload.dueDate) : undefined,
  });
  await notificationService.create({
    recipient: payload.menteeId,
    type: 'mentorship',
    title: 'New Mentorship Assignment',
    body: `Your mentor assigned: ${payload.title}`,
    link: '/mentor/sessions',
  }).catch(() => {});
  return task;
};

exports.updateMentorshipTask = async (actor, taskId, updates) => {
  const MentorshipTask = require('../../models/MentorshipTask');
  const task = await MentorshipTask.findById(taskId);
  if (!task) throw ApiError.notFound('Assignment not found');

  const isParticipant =
    String(task.mentor) === String(actor.id) || String(task.mentee) === String(actor.id);
  if (!isParticipant) throw ApiError.forbidden('You do not have access to this assignment');

  if (updates.status) task.status = updates.status;
  if (updates.submissionUrl !== undefined) task.submissionUrl = updates.submissionUrl;
  if (updates.mentorNotes !== undefined && actor.role === 'mentor') task.mentorNotes = updates.mentorNotes;
  await task.save();
  return task;
};

exports.getMenteeProgress = async (actor, menteeId) => {
  const MentorshipTask = require('../../models/MentorshipTask');
  const targetMentee = actor.role === 'student' ? actor.id : menteeId;
  if (actor.role === 'mentor') {
    const assigned = await MentorAssignment.findOne({ mentor: actor.id, mentee: targetMentee }).lean();
    if (!assigned) throw ApiError.forbidden('You can only view progress for your assigned mentees');
  }

  const [sessions, tasks, feedbacks, projectReviews] = await Promise.all([
    MentorshipSession.find({ mentee: targetMentee, ...(actor.role === 'mentor' ? { mentor: actor.id } : {}) })
      .sort({ scheduledAt: -1 })
      .lean(),
    MentorshipTask.find({ mentee: targetMentee, ...(actor.role === 'mentor' ? { mentor: actor.id } : {}) })
      .sort({ createdAt: -1 })
      .lean(),
    MentorFeedback.find({ student: targetMentee, ...(actor.role === 'mentor' ? { mentor: actor.id } : {}) })
      .sort({ createdAt: -1 })
      .lean(),
    ProjectReview.find({ reviewer: actor.id }).sort({ createdAt: -1 }).limit(10).lean(),
  ]);

  const timeline = [
    ...sessions.map((s) => ({
      id: `session-${s._id}`,
      type: 'session',
      title: s.agenda || 'Mentorship Session',
      status: s.status,
      date: s.scheduledAt,
      detail: s.notes || `${s.durationMinutes || 30} min session`,
    })),
    ...tasks.map((t) => ({
      id: `task-${t._id}`,
      type: 'assignment',
      title: t.title,
      status: t.status,
      date: t.createdAt,
      detail: t.description || t.category,
    })),
    ...feedbacks.map((f) => ({
      id: `fb-${f._id}`,
      type: 'feedback',
      title: `Feedback (${f.rating || 5}/5)`,
      status: 'recorded',
      date: f.createdAt,
      detail: f.comments || f.strengths || 'Structured mentor feedback',
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return {
    summary: {
      completedSessions: sessions.filter((s) => s.status === 'completed').length,
      totalSessions: sessions.length,
      completedAssignments: tasks.filter((t) => t.status === 'completed').length,
      totalAssignments: tasks.length,
      feedbackCount: feedbacks.length,
      projectReviewsCount: projectReviews.length,
    },
    timeline,
  };
};

