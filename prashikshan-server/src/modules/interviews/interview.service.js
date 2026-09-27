const Interview = require('../../models/Interview');
const Application = require('../../models/Application');
const ApiError = require('../../shared/ApiError');

exports.scheduleInterview = async (payload, scheduledBy) => {
  const interview = await Interview.create({ ...payload, scheduledBy });

  // Keep the job application's status and interview list in sync when
  // scheduling against a job application (InternshipApplication has its
  // own equivalent hook in the internships module).
  if (payload.targetType === 'Application') {
    await Application.findByIdAndUpdate(payload.targetId, {
      $push: { interviewIds: interview._id },
      status: 'interview_scheduled',
      $push2: undefined, // no-op guard, remove if linting complains about duplicate $push
    });
  }

  return interview;
};

exports.listForTarget = async (targetType, targetId) => {
  return Interview.find({ targetType, targetId }).populate('interviewerIds', 'name email');
};

exports.updateFeedback = async (interviewId, payload) => {
  const interview = await Interview.findByIdAndUpdate(interviewId, payload, { new: true });
  if (!interview) throw ApiError.notFound('Interview not found');

  if (payload.status === 'completed' && interview.targetType === 'Application') {
    await Application.findByIdAndUpdate(interview.targetId, { status: 'interview_completed' });
  }

  return interview;
};

exports.listUpcomingForInterviewer = async (userId) => {
  return Interview.find({ interviewerIds: userId, scheduledAt: { $gte: new Date() }, status: 'scheduled' }).sort(
    'scheduledAt'
  );
};