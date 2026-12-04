const Internship = require('../../models/Internship');
const InternshipApplication = require('../../models/InternshipApplication');
const DailyLog = require('../../models/DailyLog');
const WeeklyReport = require('../../models/WeeklyReport');
const InternshipAttendance = require('../../models/InternshipAttendance');
const Certificate = require('../../models/Certificate');
const OfferLetter = require('../../models/OfferLetter');
const Student = require('../../models/Student');
const ApiError = require('../../shared/ApiError');

async function getStudentForUser(userId) {
  const student = await Student.findOne({ user: userId });
  if (!student) throw ApiError.badRequest('Complete your student profile before applying');
  return student;
}

function pushTimeline(application, status, actorId, note) {
  application.timeline.push({ status, changedAt: new Date(), changedBy: actorId, note });
}

// --- Application lifecycle ---

exports.apply = async (internshipId, userId, { coverNote }) => {
  const internship = await Internship.findById(internshipId);
  if (!internship) throw ApiError.notFound('Internship not found');
  if (internship.status !== 'published') throw ApiError.badRequest('This internship is not accepting applications');
  if (internship.applicationDeadline < new Date()) throw ApiError.badRequest('Application deadline has passed');

  const student = await getStudentForUser(userId);

  const existing = await InternshipApplication.findOne({ internship: internshipId, student: student._id });
  if (existing) throw ApiError.conflict('You have already applied to this internship');

  const application = await InternshipApplication.create({
    internship: internshipId,
    student: student._id,
    coverNote,
    resumeUrl: student.resume?.url,
    timeline: [{ status: 'applied', changedAt: new Date(), changedBy: userId }],
  });

  internship.applicantCount += 1;
  await internship.save();

  return application;
};

exports.withdraw = async (applicationId, userId) => {
  const student = await getStudentForUser(userId);
  const application = await InternshipApplication.findOne({ _id: applicationId, student: student._id });
  if (!application) throw ApiError.notFound('Application not found');
  if (!['applied', 'shortlisted', 'interviewing'].includes(application.status)) {
    throw ApiError.conflict('Cannot withdraw an application at this stage');
  }

  application.status = 'withdrawn';
  pushTimeline(application, 'withdrawn', userId);
  await application.save();
  return application;
};

exports.listMyApplications = async (userId) => {
  const student = await getStudentForUser(userId);
  return InternshipApplication.find({ student: student._id })
    .populate('internship', 'title company status applicationDeadline')
    .sort({ createdAt: -1 });
};

exports.listApplicationsForPosting = async (internshipId, { status }, actor) => {
  const internship = await Internship.findById(internshipId);
  if (!internship) throw ApiError.notFound('Internship not found');
  if (actor.role !== 'super_admin' && String(internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this posting');
  }

  const query = { internship: internshipId };
  if (status) query.status = status;

  return InternshipApplication.find(query)
    .populate({ path: 'student', populate: { path: 'user', select: 'firstName lastName email' } })
    .sort({ createdAt: -1 });
};

exports.updateStatus = async (applicationId, status, actor, note) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  if (actor.role !== 'super_admin' && String(application.internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this application');
  }

  application.status = status;
  pushTimeline(application, status, actor.id, note);

  if (status === 'selected') {
    application.status = 'ongoing';
    application.startDate = application.internship.startDate || new Date();
    const durationDays = application.internship.duration.unit === 'months'
      ? application.internship.duration.value * 30
      : application.internship.duration.value * 7;
    application.endDate = new Date(application.startDate.getTime() + durationDays * 24 * 60 * 60 * 1000);
    pushTimeline(application, 'ongoing', actor.id, 'Internship period started');
  }

  await application.save();
  return application;
};

exports.assignMentor = async (applicationId, { collegeMentor, companyMentor }, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  if (actor.role !== 'super_admin' && String(application.internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this application');
  }

  if (collegeMentor) application.collegeMentor = collegeMentor;
  if (companyMentor) application.companyMentor = companyMentor;
  await application.save();
  return application;
};

// --- Daily logs ---

exports.submitDailyLog = async (applicationId, userId, payload) => {
  const student = await getStudentForUser(userId);
  const application = await InternshipApplication.findOne({ _id: applicationId, student: student._id });
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status !== 'ongoing') throw ApiError.badRequest('Logs can only be submitted during an active internship');

  return DailyLog.findOneAndUpdate(
    { application: applicationId, date: new Date(payload.date) },
    { $set: payload },
    { upsert: true, new: true }
  );
};

exports.listDailyLogs = async (applicationId, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  return DailyLog.find({ application: applicationId }).sort({ date: -1 });
};

exports.reviewDailyLog = async (logId, { approved, remarks }, actor) => {
  const log = await DailyLog.findById(logId);
  if (!log) throw ApiError.notFound('Log entry not found');

  log.mentorApproved = approved;
  log.mentorRemarks = remarks;
  log.reviewedBy = actor.id;
  log.reviewedAt = new Date();
  await log.save();
  return log;
};

// --- Weekly reports ---

exports.submitWeeklyReport = async (applicationId, userId, payload) => {
  const student = await getStudentForUser(userId);
  const application = await InternshipApplication.findOne({ _id: applicationId, student: student._id });
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status !== 'ongoing') throw ApiError.badRequest('Reports can only be submitted during an active internship');

  const existing = await WeeklyReport.findOne({ application: applicationId, weekNumber: payload.weekNumber });
  if (existing) throw ApiError.conflict('A report for this week has already been submitted');

  return WeeklyReport.create({ ...payload, application: applicationId });
};

exports.listWeeklyReports = async (applicationId) => {
  return WeeklyReport.find({ application: applicationId }).sort({ weekNumber: 1 });
};

exports.reviewWeeklyReport = async (reportId, { status, reviewComments }, actor) => {
  const report = await WeeklyReport.findById(reportId);
  if (!report) throw ApiError.notFound('Report not found');

  report.status = status;
  report.reviewComments = reviewComments;
  report.reviewedBy = actor.id;
  report.reviewedAt = new Date();
  await report.save();
  return report;
};

// --- Attendance ---

exports.markAttendance = async (applicationId, entries, actor) => {
  const ops = entries.map((e) => ({
    updateOne: {
      filter: { application: applicationId, date: new Date(e.date) },
      update: { $set: { status: e.status, remarks: e.remarks, markedBy: actor.id } },
      upsert: true,
    },
  }));
  await InternshipAttendance.bulkWrite(ops);
  return { markedCount: entries.length };
};

exports.getAttendanceSummary = async (applicationId) => {
  const records = await InternshipAttendance.find({ application: applicationId });
  const total = records.length;
  const present = records.filter((r) => r.status === 'present' || r.status === 'half_day').length;
  return {
    total,
    present,
    absent: records.filter((r) => r.status === 'absent').length,
    percentage: total > 0 ? Math.round((present / total) * 100) : 0,
  };
};

// --- Completion & certificate ---

exports.submitCompanyFeedback = async (applicationId, feedback, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  if (actor.role !== 'super_admin' && String(application.internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this application');
  }

  application.completionFeedback = {
    ...feedback,
    submittedBy: actor.id,
    submittedAt: new Date(),
  };
  await application.save();
  return application;
};

exports.completeInternship = async (applicationId, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  if (actor.role !== 'super_admin' && String(application.internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this application');
  }
  if (application.status !== 'ongoing') throw ApiError.badRequest('Only an ongoing internship can be marked complete');
  if (!application.completionFeedback?.rating) {
    throw ApiError.badRequest('Company feedback must be submitted before completing the internship');
  }

  application.status = 'completed';
  pushTimeline(application, 'completed', actor.id);

  const certificate = await Certificate.create({
    student: application.student,
    type: 'internship_completion',
    sourceApplication: application._id,
    title: `Internship Completion — ${application.internship.title}`,
    issuer: 'Prashikshan Platform',
  });

  application.certificateId = certificate._id;
  await application.save();

  return { application, certificate };
};

// --- Analytics ---

exports.getInternshipAnalytics = async (companyId) => {
  const internships = await Internship.find({ company: companyId });
  const internshipIds = internships.map((i) => i._id);

  const applications = await InternshipApplication.find({ internship: { $in: internshipIds } });

  return {
    totalPostings: internships.length,
    publishedPostings: internships.filter((i) => i.status === 'published').length,
    totalApplications: applications.length,
    ongoingInterns: applications.filter((a) => a.status === 'ongoing').length,
    completedInterns: applications.filter((a) => a.status === 'completed').length,
    averageRating: (() => {
      const rated = applications.filter((a) => a.completionFeedback?.rating);
      if (rated.length === 0) return null;
      return Math.round((rated.reduce((sum, a) => sum + a.completionFeedback.rating, 0) / rated.length) * 10) / 10;
    })(),
  };
};

// --- Offer letter ---

exports.issueOffer = async (applicationId, payload, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('internship');
  if (!application) throw ApiError.notFound('Application not found');
  if (actor.role !== 'super_admin' && String(application.internship.postedBy) !== String(actor.id)) {
    throw ApiError.forbidden('You do not have access to this application');
  }
  if (application.status !== 'interviewing' && application.status !== 'shortlisted') {
    throw ApiError.badRequest('Offers can only be issued after shortlisting or interviewing');
  }

  const offer = await OfferLetter.create({ ...payload, application: applicationId, issuedBy: actor.id });

  application.status = 'offered';
  application.offerLetter = offer._id;
  pushTimeline(application, 'offered', actor.id);
  await application.save();

  return offer;
};

exports.respondToOffer = async (applicationId, userId, { decision }) => {
  const student = await getStudentForUser(userId);
  const application = await InternshipApplication.findOne({ _id: applicationId, student: student._id }).populate('offerLetter');
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status !== 'offered') throw ApiError.badRequest('No pending offer for this application');

  const offer = await OfferLetter.findById(application.offerLetter);
  offer.status = decision === 'accept' ? 'accepted' : 'rejected';
  offer.respondedAt = new Date();
  await offer.save();

  application.status = decision === 'accept' ? 'selected' : 'rejected';
  pushTimeline(application, application.status, userId, `Offer ${offer.status} by student`);
  await application.save();

  return { application, offer };
};

exports.getOffer = async (applicationId, actor) => {
  const application = await InternshipApplication.findById(applicationId).populate('offerLetter');
  if (!application) throw ApiError.notFound('Application not found');
  if (!application.offerLetter) throw ApiError.notFound('No offer letter issued for this application');
  return application.offerLetter;
};

// --- Evaluation ---

exports.submitMentorEvaluation = async (applicationId, payload, actor) => {
  const application = await InternshipApplication.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  if (String(application.collegeMentor) !== String(actor.id) && actor.role !== 'super_admin') {
    throw ApiError.forbidden('Only the assigned mentor can evaluate this internship');
  }

  application.mentorEvaluation = {
    ...payload,
    evaluatedBy: actor.id,
    evaluatedAt: new Date(),
  };
  await application.save();
  return application;
};

exports.getEvaluation = async (applicationId) => {
  const application = await InternshipApplication.findById(applicationId).select('mentorEvaluation completionFeedback');
  if (!application) throw ApiError.notFound('Application not found');
  return { mentorEvaluation: application.mentorEvaluation, companyFeedback: application.completionFeedback };
};

exports.getTimeline = async (applicationId) => {
  const application = await InternshipApplication.findById(applicationId)
    .select('timeline')
    .populate('timeline.changedBy', 'firstName lastName');
  if (!application) throw ApiError.notFound('Application not found');
  return application.timeline;
};

exports.listTasks = async (applicationId) => {
  const application = await InternshipApplication.findById(applicationId).select('tasks');
  if (!application) throw ApiError.notFound('Application not found');
  return application.tasks || [];
};

exports.addTask = async (applicationId, user, payload) => {
  const application = await InternshipApplication.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  application.tasks.push({
    title: String(payload.title || '').trim(),
    description: String(payload.description || '').trim(),
    status: payload.status || 'todo',
    dueDate: payload.dueDate || undefined,
    assignedByRole: user?.role || 'student',
  });
  await application.save();
  return application.tasks;
};

exports.updateTask = async (applicationId, taskId, updates) => {
  const application = await InternshipApplication.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  const task = application.tasks.id(taskId);
  if (!task) throw ApiError.notFound('Task not found');
  if (updates.title !== undefined) task.title = String(updates.title).trim();
  if (updates.description !== undefined) task.description = String(updates.description).trim();
  if (updates.status !== undefined) task.status = updates.status;
  if (updates.dueDate !== undefined) task.dueDate = updates.dueDate;
  await application.save();
  return application.tasks;
};
