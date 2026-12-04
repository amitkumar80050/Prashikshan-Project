const Job = require('../../models/Job');
const Application = require('../../models/Application');
const Student = require('../../models/Student');
const User = require('../../models/User');
const Interview = require('../../models/Interview');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');
const { rankCandidate } = require('../../utils/aiRanking');
const notificationService = require('../notifications/notification.service');
const logger = require('../../config/logger');

const STATUS_TRANSITIONS = {
  applied: ['under_review', 'shortlisted', 'rejected', 'withdrawn'],
  under_review: ['shortlisted', 'rejected', 'withdrawn'],
  shortlisted: ['assessment_pending', 'interview_scheduled', 'rejected', 'withdrawn'],
  assessment_pending: ['assessment_completed', 'rejected', 'withdrawn'],
  assessment_completed: ['interview_scheduled', 'rejected', 'withdrawn'],
  interview_scheduled: ['interview_completed', 'rejected', 'withdrawn'],
  interview_completed: ['selected', 'rejected', 'withdrawn'],
  selected: ['offered', 'rejected'],
  offered: ['offer_accepted', 'offer_declined'],
  offer_accepted: ['joining', 'placed'],
  joining: ['placed'],
  offer_declined: [],
  rejected: [],
  withdrawn: [],
  placed: [],
};

function assertTransition(currentStatus, nextStatus, expectedStatus) {
  if (expectedStatus && currentStatus !== expectedStatus) {
    throw ApiError.conflict('Candidate stage changed. Refresh the pipeline and try again.');
  }
  if (!(STATUS_TRANSITIONS[currentStatus] || []).includes(nextStatus)) {
    throw ApiError.conflict(`Cannot move a candidate from ${currentStatus} to ${nextStatus}.`);
  }
}

function assertJobTenant(job, tenantFilter = {}) {
  if (!job) throw ApiError.notFound('Job not found');
  if (tenantFilter.superAdmin) return;
  if (!tenantFilter.company && !tenantFilter.collegeId) {
    throw ApiError.forbidden('A tenant scope is required for this action');
  }
  if (tenantFilter.company && String(job.company) !== String(tenantFilter.company)) {
    throw ApiError.notFound('Job not found');
  }
  if (tenantFilter.collegeId && String(job.collegeId) !== String(tenantFilter.collegeId)) {
    throw ApiError.notFound('Job not found');
  }
}

function databaseTenantFilter(tenantFilter = {}) {
  const { superAdmin, ...filter } = tenantFilter;
  return superAdmin ? {} : filter;
}

async function getApplicationForTenant(applicationId, tenantFilter) {
  const application = await Application.findById(applicationId).populate('jobId', 'company collegeId');
  if (!application) throw ApiError.notFound('Application not found');
  assertJobTenant(application.jobId, tenantFilter);
  return application;
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function notifyUser(recipient, type, title, body, link) {
  if (!recipient) return;
  try {
    await notificationService.create({ recipient, type, title, body, link });
  } catch (error) {
    logger.warn(`Recruitment notification failed: ${error.message}`);
  }
}

async function notifyApplicationParties(applicationId, { notifyStudent = false, notifyRecruiters = false, title, body }) {
  try {
    const application = await Application.findById(applicationId)
      .populate({ path: 'studentId', select: 'user', populate: { path: 'user', select: 'firstName' } })
      .populate('jobId', 'title company');
    if (!application) return;
    if (notifyStudent) {
      await notifyUser(application.studentId?.user?._id, 'application_update', title, body, '/jobs/mine');
    }
    if (notifyRecruiters && application.jobId?.company) {
      const recruiters = await User.find({
        company: application.jobId.company,
        role: { $in: ['company_hr', 'recruiter'] },
        isActive: true,
      }).select('_id');
      await Promise.all(recruiters.map((user) => notifyUser(
        user._id,
        'application_update',
        title,
        body,
        `/jobs/${application.jobId._id}/applicants`
      )));
    }
  } catch (error) {
    logger.warn(`Recruitment notification lookup failed: ${error.message}`);
  }
}

// ---- Job CRUD -------------------------------------------------------------

exports.createJob = async (payload) => {
  return Job.create(payload);
};

exports.updateJob = async (jobId, tenantFilter, payload) => {
  if (!tenantFilter?.company && !tenantFilter?.collegeId && !tenantFilter?.superAdmin) throw ApiError.forbidden('A tenant scope is required for this action');
  const editableFields = [
    'title', 'description', 'jobType', 'workMode', 'driveType', 'department', 'location',
    'skillsRequired', 'experienceRequired', 'salaryRange', 'openings', 'eligibility',
    'applicationDeadline', 'status',
  ];
  const updates = Object.fromEntries(editableFields
    .filter((field) => payload[field] !== undefined)
    .map((field) => [field, payload[field]]));
  const job = await Job.findOneAndUpdate({ _id: jobId, ...databaseTenantFilter(tenantFilter) }, updates, { new: true, runValidators: true });
  if (!job) throw ApiError.notFound('Job not found');
  return job;
};

exports.deleteJob = async (jobId, tenantFilter, userId) => {
  if (!tenantFilter?.company && !tenantFilter?.collegeId && !tenantFilter?.superAdmin) throw ApiError.forbidden('A tenant scope is required for this action');
  const job = await Job.findOne({ _id: jobId, ...databaseTenantFilter(tenantFilter) });
  if (!job) throw ApiError.notFound('Job not found');
  await job.softDelete(userId);
};

exports.getJobById = async (jobId) => {
  const job = await Job.findById(jobId).populate('company', 'name logoUrl industry');
  if (!job) throw ApiError.notFound('Job not found');
  return job;
};

exports.listJobs = async (reqQuery, extraFilter = {}) => {
  const { page, limit, sort, search, jobType, workMode, location, skills, minSalary, maxSalary, minExperience, maxExperience } = reqQuery;
  const filters = { page, limit, sort, search };

  if (jobType) filters.jobType = jobType;
  if (workMode) filters.workMode = workMode;
  if (location) filters.location = { $regex: escapeRegex(location), $options: 'i' };
  if (skills) filters.skillsRequired = { $in: skills.split(',').map((skill) => skill.trim()).filter(Boolean) };
  if (minSalary !== undefined) filters['salaryRange.max'] = { $gte: Number(minSalary) * 100000 };
  if (maxSalary !== undefined) filters['salaryRange.min'] = { $lte: Number(maxSalary) * 100000 };
  if (minExperience !== undefined) filters['experienceRequired.max'] = { $gte: Number(minExperience) };
  if (maxExperience !== undefined) filters['experienceRequired.min'] = { $lte: Number(maxExperience) };

  const { items, meta } = await buildQuery(Job, { ...filters, ...extraFilter }, {
    searchFields: ['title', 'description', 'skillsRequired'],
  });
  return { items, meta };
};

// ---- Applications (sub-resource of a job) ---------------------------------

exports.applyToJob = async (jobId, studentId, payload) => {
  const job = await Job.findById(jobId);
  if (!job || job.status !== 'open') throw ApiError.badRequest('This job is not open for applications');
  if (job.applicationDeadline && job.applicationDeadline < new Date()) {
    throw ApiError.badRequest('Application deadline has passed');
  }

  const existing = await Application.findOne({ jobId, studentId });
  if (existing) throw ApiError.conflict('You have already applied to this job');

  const application = await Application.create({
    jobId,
    studentId,
    resumeSnapshotUrl: payload.resumeSnapshotUrl,
    coverLetter: payload.coverLetter,
    statusHistory: [{ status: 'applied' }],
  });
  await notifyApplicationParties(application._id, {
    notifyRecruiters: true,
    title: 'New job application',
    body: `A candidate applied for ${job.title}.`,
  });
  return application;
};

exports.getMyApplications = async (studentId) => {
  return Application.find({ studentId }).populate({
    path: 'jobId',
    select: 'title company status',
    populate: { path: 'company', select: 'name' },
  });
};

exports.listApplicationsForJob = async (jobId, reqQuery, tenantFilter = {}) => {
  if (!tenantFilter.company && !tenantFilter.collegeId && !tenantFilter.superAdmin) throw ApiError.forbidden('A tenant scope is required for this action');
  const job = await Job.findOne({ _id: jobId, ...databaseTenantFilter(tenantFilter) });
  if (!job) throw ApiError.notFound('Job not found');
  const { items, meta } = await buildQuery(Application, { ...reqQuery, jobId: job._id }, {
    defaultSort: '-aiRankScore',
  });
  await Application.populate(items, {
    path: 'studentId',
    select: 'user department course skills experience education resume portfolio',
    populate: { path: 'user', select: 'firstName lastName email' },
  });
  await Application.populate(items, {
    path: 'recruiterNotes.author',
    select: 'firstName lastName',
  });
  return { items, meta };
};

exports.updateApplicationStatus = async (applicationId, status, userId, note, tenantFilter, expectedStatus) => {
  const application = await getApplicationForTenant(applicationId, tenantFilter);
  assertTransition(application.status, status, expectedStatus);
  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, status: application.status },
    { $set: { status }, $push: { statusHistory: { status, changedBy: userId, note } } },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('Candidate stage changed. Refresh the pipeline and try again.');
  await notifyApplicationParties(applicationId, {
    notifyStudent: true,
    title: 'Application status updated',
    body: `Your application moved to ${status.replaceAll('_', ' ')}.`,
  });
  return updated;
};

// ---- AI candidate ranking ---------------------------------------------------

exports.matchApplicationsForJob = async (jobId, applicationIds = [], tenantFilter = {}) => {
  if (!tenantFilter.company && !tenantFilter.collegeId && !tenantFilter.superAdmin) throw ApiError.forbidden('A tenant scope is required for this action');
  const job = await Job.findOne({ _id: jobId, ...databaseTenantFilter(tenantFilter) });
  if (!job) throw ApiError.notFound('Job not found');

  const filter = { jobId, status: { $nin: ['withdrawn', 'rejected'] } };
  if (applicationIds.length) filter._id = { $in: applicationIds };
  const applications = await Application.find(filter).populate({
    path: 'studentId',
    select: 'skills department course education experience resume',
  });

  const updates = await Promise.all(
    applications.map(async (application) => {
      const { aiRankScore, aiRankDetails } = rankCandidate(job, application.studentId, application);
      application.aiRankScore = aiRankScore;
      application.aiRankDetails = aiRankDetails;
      await application.save();
      return application;
    })
  );

  return updates.sort((a, b) => b.aiRankScore - a.aiRankScore);
};

exports.rankApplicationsForJob = async (jobId, tenantFilter = {}) =>
  exports.matchApplicationsForJob(jobId, [], tenantFilter);

/**
 * Module 17: Ethical, fairness-audited AI candidate explanation.
 * Strips all PII/demographic attributes (name, gender, age, photo, address, college name)
 * before evaluating job-relevant skills, anonymized degree/experience, and project evidence.
 */
exports.explainCandidateMatch = async (jobId, applicationId, tenantFilter = {}) => {
  if (!tenantFilter.company && !tenantFilter.collegeId && !tenantFilter.superAdmin) {
    throw ApiError.forbidden('A tenant scope is required for this action');
  }

  const job = await Job.findOne({ _id: jobId, ...databaseTenantFilter(tenantFilter) }).lean();
  if (!job) throw ApiError.notFound('Job not found');

  const application = await Application.findOne({ _id: applicationId, jobId })
    .populate({
      path: 'studentId',
      select: 'skills department course year cgpa education experience portfolio certifications',
    })
    .lean();
  if (!application) throw ApiError.notFound('Application not found');

  const student = application.studentId || {};
  const { aiRankScore, aiRankDetails } = rankCandidate(job, student, application);
  const matchingSkills = aiRankDetails?.matchedSkills || [];
  const missingSkills = aiRankDetails?.missingSkills || [];

  const experienceHighlights = (student.experience || []).slice(0, 3).map(
    (ex) => `${ex.title || 'Role'} (${ex.employmentType || 'experience'})`
  );
  const projectSnippets = (student.portfolio?.projects || []).slice(0, 3).map((pr) => ({
    criterion: `Project: ${pr.title || 'Technical Build'}`,
    sourceQuote: pr.description
      ? pr.description.slice(0, 180)
      : `Built with ${(pr.techStack || []).join(', ') || 'modern stack'}`,
  }));

  const certSnippets = (student.certifications || []).slice(0, 2).map((c) => ({
    criterion: 'Verified Credential',
    sourceQuote: `${c.name} — ${c.issuer}`,
  }));

  const evidenceSnippets = [...projectSnippets, ...certSnippets];
  const eduScore = student.cgpa ? Math.min(100, Math.round((student.cgpa / 10) * 100)) : 70;
  const expScore = Math.min(100, 45 + (student.experience?.length || 0) * 20 + (student.portfolio?.projects?.length || 0) * 10);

  const explanationSummary = matchingSkills.length
    ? `Matches ${matchingSkills.length} required skill(s) (${matchingSkills.slice(0, 4).join(', ')}). ${
        missingSkills.length ? `Gap areas to probe: ${missingSkills.slice(0, 3).join(', ')}.` : 'Meets all core skill criteria.'
      }`
    : 'Limited direct skill overlap; evaluate transferable coursework and project depth.';

  const interviewFocus = [
    ...(missingSkills.slice(0, 2).map((s) => `Assess foundational readiness in ${s}`)),
    ...(projectSnippets[0] ? [`Deep-dive into architecture decisions for ${projectSnippets[0].criterion}`] : ['Review hands-on problem solving']),
  ];

  const AiCandidateMatch = require('../../models/AiCandidateMatch');
  const record = await AiCandidateMatch.create({
    jobId,
    applicationId,
    studentId: student._id,
    matchPercentage: aiRankScore,
    skillComparison: {
      matched: matchingSkills,
      partial: [],
    },
    educationRelevance: {
      score: eduScore,
      notes: `${student.course || 'Degree program'}${student.department ? ` · ${student.department}` : ''}${
        student.cgpa ? ` · CGPA ${student.cgpa}` : ''
      }`,
    },
    experienceRelevance: {
      score: expScore,
      highlights: experienceHighlights,
    },
    evidenceSnippets,
    matchingSkills,
    missingSkills,
    explanationSummary,
    interviewFocus,
  });

  return record;
};

exports.addRecruiterNote = async (applicationId, text, userId, tenantFilter) => {
  const application = await getApplicationForTenant(applicationId, tenantFilter);
  application.recruiterNotes.push({ author: userId, text });
  await application.save();
  return application.recruiterNotes.at(-1);
};

exports.assignRecruitmentAssessment = async (applicationId, payload, userId, tenantFilter, expectedStatus) => {
  const application = await getApplicationForTenant(applicationId, tenantFilter);
  if (!['shortlisted', 'assessment_pending'].includes(application.status)) {
    throw ApiError.conflict('Assessments can only be assigned to shortlisted candidates.');
  }
  if (expectedStatus && application.status !== expectedStatus) {
    throw ApiError.conflict('Candidate stage changed. Refresh the pipeline and try again.');
  }

  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, status: application.status },
    {
      $set: {
        status: 'assessment_pending',
        recruitmentAssessment: {
          title: payload.title,
          instructions: payload.instructions,
          dueAt: payload.dueAt,
          status: 'assigned',
          assignedBy: userId,
          assignedAt: new Date(),
        },
      },
      $push: { statusHistory: { status: 'assessment_pending', changedBy: userId, note: 'Recruitment assessment assigned' } },
    },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('Candidate stage changed. Refresh the pipeline and try again.');
  await notifyApplicationParties(applicationId, {
    notifyStudent: true,
    title: 'Recruitment assessment assigned',
    body: `Complete ${payload.title} by ${new Date(payload.dueAt).toLocaleString()}.`,
  });
  return updated;
};

exports.submitRecruitmentAssessment = async (applicationId, studentId, payload) => {
  const updated = await Application.findOneAndUpdate(
    {
      _id: applicationId,
      studentId,
      status: 'assessment_pending',
      'recruitmentAssessment.status': 'assigned',
      'recruitmentAssessment.dueAt': { $gt: new Date() },
    },
    {
      $set: {
        status: 'assessment_completed',
        'recruitmentAssessment.status': 'submitted',
        'recruitmentAssessment.submissionUrl': payload.submissionUrl,
        'recruitmentAssessment.submissionText': payload.submissionText,
        'recruitmentAssessment.submittedAt': new Date(),
      },
      $push: { statusHistory: { status: 'assessment_completed', changedBy: payload.userId, note: 'Assessment submitted' } },
    },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('Assessment is no longer open for submission. Refresh and try again.');
  await notifyApplicationParties(applicationId, {
    notifyRecruiters: true,
    title: 'Assessment submitted',
    body: 'A candidate submitted a recruitment assessment for review.',
  });
  return updated;
};

exports.reviewRecruitmentAssessment = async (applicationId, payload, userId, tenantFilter) => {
  await getApplicationForTenant(applicationId, tenantFilter);
  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, 'recruitmentAssessment.status': 'submitted' },
    {
      $set: {
        'recruitmentAssessment.status': 'reviewed',
        'recruitmentAssessment.score': payload.score,
        'recruitmentAssessment.feedback': payload.feedback,
        'recruitmentAssessment.reviewedBy': userId,
        'recruitmentAssessment.reviewedAt': new Date(),
      },
    },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('No submitted assessment is available to review.');
  await notifyApplicationParties(applicationId, {
    notifyStudent: true,
    title: 'Assessment reviewed',
    body: `Your assessment received a score of ${payload.score}%.`,
  });
  return updated;
};

// ---- Offer letters -----------------------------------------------------------

exports.issueOffer = async (applicationId, offerPayload, issuedBy, tenantFilter) => {
  const application = await getApplicationForTenant(applicationId, tenantFilter);
  assertTransition(application.status, 'offered');
  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, status: application.status },
    {
      $set: { status: 'offered', offerDetails: { ...offerPayload, issuedBy, issuedAt: new Date() } },
      $push: { statusHistory: { status: 'offered', changedBy: issuedBy } },
    },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('Candidate stage changed. Refresh the pipeline and try again.');
  await notifyApplicationParties(applicationId, {
    notifyStudent: true,
    title: 'You received a job offer',
    body: 'Review and respond to the offer in My Job Applications.',
  });
  return updated;
};

exports.respondToOffer = async (applicationId, studentId, response, userId = studentId) => {
  const status = response === 'accept' ? 'offer_accepted' : 'offer_declined';
  const updated = await Application.findOneAndUpdate(
    { _id: applicationId, studentId, status: 'offered' },
    {
      $set: { status, 'offerDetails.respondedAt': new Date() },
      $push: { statusHistory: { status, changedBy: userId } },
    },
    { new: true, runValidators: true }
  );
  if (!updated) throw ApiError.conflict('Offer is no longer pending or does not belong to you.');

  if (response === 'accept') {
    await Student.findByIdAndUpdate(studentId, {
      placementStatus: 'placed',
    });
  }
  return updated;
};

// ---- Placement tracking -------------------------------------------------------

exports.getPlacementStats = async (tenantFilter) => {
  const jobIds = await Job.find(tenantFilter).distinct('_id');

  const [statusCounts, offerAcceptedCount] = await Promise.all([
    Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({ jobId: { $in: jobIds }, status: 'offer_accepted' }),
  ]);

  return {
    totalJobs: jobIds.length,
    totalPlaced: offerAcceptedCount,
    byStatus: statusCounts.reduce((acc, { _id, count }) => ({ ...acc, [_id]: count }), {}),
  };
};

exports.getRecruitmentAnalytics = async (jobId, tenantFilter = {}) => {
  if (!tenantFilter.company && !tenantFilter.collegeId && !tenantFilter.superAdmin) throw ApiError.forbidden('A tenant scope is required for this action');
  const job = await Job.findOne({ _id: jobId, ...databaseTenantFilter(tenantFilter) }).select('title');
  if (!job) throw ApiError.notFound('Job not found');

  const [statusCounts, matchSummary, interviewCount] = await Promise.all([
    Application.aggregate([
      { $match: { jobId: job._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { jobId: job._id, aiRankScore: { $exists: true } } },
      { $group: { _id: null, average: { $avg: '$aiRankScore' }, count: { $sum: 1 } } },
    ]),
    Interview.countDocuments({ targetType: 'Application', targetId: { $in: await Application.find({ jobId: job._id }).distinct('_id') } }),
  ]);
  const stages = statusCounts.reduce((result, stage) => ({ ...result, [stage._id]: stage.count }), {});
  const totalApplications = Object.values(stages).reduce((sum, count) => sum + count, 0);

  return {
    jobId: job._id,
    jobTitle: job.title,
    totalApplications,
    stages,
    interviews: interviewCount,
    offers: (stages.offered || 0) + (stages.offer_accepted || 0) + (stages.offer_declined || 0),
    placed: stages.placed || 0,
    averageMatchScore: matchSummary[0] ? Math.round(matchSummary[0].average) : null,
    matchedCandidates: matchSummary[0]?.count || 0,
  };
};
