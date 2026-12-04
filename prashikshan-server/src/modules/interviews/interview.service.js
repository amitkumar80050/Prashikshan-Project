const Interview = require('../../models/Interview');
const Application = require('../../models/Application');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const logger = require('../../config/logger');

async function notifyRecipients(recipients, title, body, link) {
  try {
    await Promise.all([...new Set(recipients.filter(Boolean).map(String))].map((recipient) => notificationService.create({
      recipient,
      type: 'meeting_invite',
      title,
      body,
      link,
    })));
  } catch (error) {
    logger.warn(`Interview notification failed: ${error.message}`);
  }
}

function assertApplicationScope(application, tenantFilter = {}, actor, interviewerIds = []) {
  const job = application?.jobId;
  if (!job) throw ApiError.notFound('Application not found');
  if (actor?.role === 'mentor') {
    if (!interviewerIds.some((id) => String(id) === String(actor.id))) throw ApiError.forbidden('You are not assigned to this interview');
    return;
  }
  if (tenantFilter.company && String(job.company) === String(tenantFilter.company)) return;
  if (tenantFilter.collegeId && String(job.collegeId) === String(tenantFilter.collegeId)) return;
  if (actor?.role === 'student' && String(application.studentId) === String(actor.studentProfileId)) return;
  throw ApiError.notFound('Application not found');
}

exports.scheduleInterview = async (payload, scheduledBy, tenantFilter = {}, actor) => {
  if (payload.targetType === 'Application') {
    if (actor?.role === 'mentor') throw ApiError.forbidden('Only the hiring team can schedule recruitment interviews');
    const application = await Application.findById(payload.targetId).populate('jobId', 'company collegeId');
    assertApplicationScope(application, tenantFilter, actor);
    if (!['shortlisted', 'assessment_completed', 'interview_completed', 'interview_scheduled'].includes(application.status)) {
      throw ApiError.conflict('Candidate is not at a stage that can be interviewed. Refresh the pipeline.');
    }

    const interview = await Interview.create({
      ...payload,
      interviewerIds: payload.interviewerIds?.length ? payload.interviewerIds : [scheduledBy],
      scheduledBy,
    });
    const updated = await Application.findOneAndUpdate(
      { _id: application._id, status: application.status },
      {
        $set: { status: 'interview_scheduled' },
        $push: {
          interviewIds: interview._id,
          statusHistory: { status: 'interview_scheduled', changedBy: scheduledBy, note: `${payload.round || 'Interview'} scheduled` },
        },
      },
      { new: true }
    );
    if (!updated) {
      await interview.deleteOne();
      throw ApiError.conflict('Candidate stage changed while scheduling. Refresh the pipeline.');
    }
    const applicationWithStudent = await Application.findById(application._id)
      .populate({ path: 'studentId', select: 'user', populate: { path: 'user', select: 'firstName' } })
      .populate('jobId', 'title');
    const scheduledText = `${payload.round || 'Interview'} for ${applicationWithStudent?.jobId?.title || 'your application'} is scheduled for ${new Date(payload.scheduledAt).toLocaleString()}.`;
    await Promise.all([
      notifyRecipients([applicationWithStudent?.studentId?.user?._id], 'Recruitment interview scheduled', scheduledText, '/jobs/mine'),
      notifyRecipients(interview.interviewerIds || [], 'Recruitment interview scheduled', scheduledText, `/jobs/${application.jobId._id}/applicants`),
    ]);
    return interview;
  }

  return Interview.create({ ...payload, interviewerIds: payload.interviewerIds?.length ? payload.interviewerIds : [scheduledBy], scheduledBy });
};

exports.listForTarget = async (targetType, targetId, actor, tenantFilter = {}) => {
  if (targetType === 'Application') {
    const application = await Application.findById(targetId).populate('jobId', 'company collegeId');
    assertApplicationScope(application, tenantFilter, actor);
  }
  return Interview.find({ targetType, targetId }).populate('interviewerIds', 'firstName lastName email');
};

exports.updateFeedback = async (interviewId, payload, actor, tenantFilter = {}) => {
  const existingInterview = await Interview.findById(interviewId);
  if (!existingInterview) throw ApiError.notFound('Interview not found');
  if (payload.status === 'completed' && existingInterview.status !== 'scheduled') {
    throw ApiError.conflict('This interview is no longer scheduled. Refresh the candidate record.');
  }
  if (existingInterview.targetType === 'Application') {
    const application = await Application.findById(existingInterview.targetId).populate('jobId', 'company collegeId');
    assertApplicationScope(application, tenantFilter, actor, existingInterview.interviewerIds);
  }
  const editableFields = ['feedback', 'rating', 'recommendation', 'status'];
  const updates = Object.fromEntries(editableFields
    .filter((field) => payload[field] !== undefined)
    .map((field) => [field, payload[field]]));
  const interview = await Interview.findOneAndUpdate(
    { _id: interviewId, status: existingInterview.status },
    updates,
    { new: true, runValidators: true }
  );
  if (!interview) throw ApiError.conflict('Interview changed while saving. Refresh and try again.');
  if (payload.status === 'completed' && interview.targetType === 'Application') {
    const application = await Application.findById(interview.targetId)
      .populate({ path: 'studentId', select: 'user', populate: { path: 'user', select: 'firstName' } })
      .populate('jobId', 'title');
    await notifyRecipients(
      [application?.studentId?.user?._id],
      'Interview round completed',
      `${interview.round} interview for ${application?.jobId?.title || 'your application'} has been marked complete.`,
      '/jobs/mine'
    );
  }

  if (payload.status === 'completed' && interview.targetType === 'Application') {
    await Application.findOneAndUpdate(
      { _id: interview.targetId, status: 'interview_scheduled' },
      {
        $set: { status: 'interview_completed' },
        $push: { statusHistory: { status: 'interview_completed', changedBy: actor.id, note: `${interview.round} interview completed` } },
      },
      { new: true }
    );
  }

  return interview;
};

exports.listUpcomingForInterviewer = async (userId) => {
  return Interview.find({ interviewerIds: userId, scheduledAt: { $gte: new Date() }, status: 'scheduled' }).sort(
    'scheduledAt'
  );
};