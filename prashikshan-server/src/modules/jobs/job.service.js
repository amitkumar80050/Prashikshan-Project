const Job = require('../../models/Job');
const Application = require('../../models/Application');
const Student = require('../../models/Student');
const ApiError = require('../../shared/ApiError');
const buildQuery = require('../../shared/queryBuilder');
const { rankCandidate } = require('../../utils/aiRanking');

// ---- Job CRUD -------------------------------------------------------------

exports.createJob = async (payload) => {
  return Job.create(payload);
};

exports.updateJob = async (jobId, tenantFilter, payload) => {
  const job = await Job.findOneAndUpdate({ _id: jobId, ...tenantFilter }, payload, { new: true });
  if (!job) throw ApiError.notFound('Job not found');
  return job;
};

exports.deleteJob = async (jobId, tenantFilter, userId) => {
  const job = await Job.findOne({ _id: jobId, ...tenantFilter });
  if (!job) throw ApiError.notFound('Job not found');
  await job.softDelete(userId);
};

exports.getJobById = async (jobId) => {
  const job = await Job.findById(jobId).populate('company', 'name logoUrl industry');
  if (!job) throw ApiError.notFound('Job not found');
  return job;
};

exports.listJobs = async (reqQuery, extraFilter = {}) => {
  const { items, meta } = await buildQuery(Job, { ...reqQuery, ...extraFilter }, {
    searchFields: ['title', 'description'],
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

  return Application.create({ jobId, studentId, ...payload });
};

exports.getMyApplications = async (studentId) => {
  return Application.find({ studentId }).populate({
    path: 'jobId',
    select: 'title company status',
    populate: { path: 'company', select: 'name' },
  });
};

exports.listApplicationsForJob = async (jobId, reqQuery) => {
  const { items, meta } = await buildQuery(Application, { ...reqQuery, jobId }, {
    defaultSort: '-aiRankScore',
  });
  return { items, meta };
};

exports.updateApplicationStatus = async (applicationId, status, userId, note) => {
  const application = await Application.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');

  application.status = status;
  application.statusHistory.push({ status, changedBy: userId, note });
  await application.save();
  return application;
};

// ---- AI candidate ranking ---------------------------------------------------

exports.rankApplicationsForJob = async (jobId) => {
  const job = await Job.findById(jobId);
  if (!job) throw ApiError.notFound('Job not found');

  const applications = await Application.find({ jobId, status: { $ne: 'withdrawn' } }).populate('studentId');

  const updates = await Promise.all(
    applications.map(async (application) => {
      const { aiRankScore, aiRankDetails } = rankCandidate(job, application.studentId);
      application.aiRankScore = aiRankScore;
      application.aiRankDetails = aiRankDetails;
      await application.save();
      return application;
    })
  );

  return updates.sort((a, b) => b.aiRankScore - a.aiRankScore);
};

// ---- Offer letters -----------------------------------------------------------

exports.issueOffer = async (applicationId, offerPayload, issuedBy) => {
  const application = await Application.findById(applicationId);
  if (!application) throw ApiError.notFound('Application not found');

  application.offerDetails = { ...offerPayload, issuedBy, issuedAt: new Date() };
  application.status = 'offered';
  application.statusHistory.push({ status: 'offered', changedBy: issuedBy });
  await application.save();
  return application;
};

exports.respondToOffer = async (applicationId, studentUserId, response) => {
  const application = await Application.findById(applicationId).populate('studentId');
  if (!application) throw ApiError.notFound('Application not found');
  if (application.status !== 'offered') throw ApiError.badRequest('No pending offer on this application');

  application.offerDetails.respondedAt = new Date();

  if (response === 'accept') {
    application.status = 'offer_accepted';
    application.statusHistory.push({ status: 'offer_accepted', changedBy: studentUserId });
    await Student.findByIdAndUpdate(application.studentId._id || application.studentId, {
      placementStatus: 'placed',
    });
  } else {
    application.status = 'offer_declined';
    application.statusHistory.push({ status: 'offer_declined', changedBy: studentUserId });
  }

  await application.save();
  return application;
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
