const interviewService = require('../../src/modules/interviews/interview.service');
const jobService = require('../../src/modules/jobs/job.service');
const Interview = require('../../src/models/Interview');
const Application = require('../../src/models/Application');
const { createCompanyWithHR, createStudent } = require('../factories');
const ApiError = require('../../src/shared/ApiError');

describe('interview.service recruitment workflow', () => {
  it('scopes interview scheduling and audits candidate-stage changes', async () => {
    const { user, company, hr } = await createCompanyWithHR();
    const { user: studentUser, student } = await createStudent({}, { skills: [] });
    const job = await jobService.createJob({ company: company._id, postedBy: hr._id, title: 'Software Engineer', description: 'Build software' });
    const application = await jobService.applyToJob(job._id, student._id, { resumeSnapshotUrl: 'https://example.com/resume.pdf' });
    await jobService.updateApplicationStatus(application._id, 'shortlisted', user._id, '', { company: company._id }, 'applied');

    const interview = await interviewService.scheduleInterview({
      targetType: 'Application',
      targetId: application._id,
      round: 'technical',
      scheduledAt: new Date(Date.now() + 86400000),
      mode: 'online',
      interviewerIds: [user._id],
    }, user._id, { company: company._id }, user);

    const scheduled = await Application.findById(application._id);
    expect(interview.round).toBe('technical');
    expect(scheduled.status).toBe('interview_scheduled');
    expect(scheduled.statusHistory.at(-1).note).toContain('technical');

    const completed = await interviewService.updateFeedback(interview._id, {
      status: 'completed',
      rating: 4,
      recommendation: 'advance',
      feedback: 'Strong technical fundamentals',
      targetId: require('../factories').objectId(),
    }, user, { company: company._id });
    const reviewed = await Application.findById(application._id);

    expect(completed.rating).toBe(4);
    expect(completed.targetId.toString()).toBe(application._id.toString());
    expect(reviewed.status).toBe('interview_completed');
    expect(String(reviewed.statusHistory.at(-1).changedBy)).toBe(String(user._id));
    expect(studentUser).toBeDefined();
  });

  it('does not allow another company to schedule a job interview', async () => {
    const owner = await createCompanyWithHR();
    const other = await createCompanyWithHR();
    const { student } = await createStudent({}, { skills: [] });
    const job = await jobService.createJob({ company: owner.company._id, postedBy: owner.hr._id, title: 'QA', description: 'Test' });
    const application = await jobService.applyToJob(job._id, student._id, { resumeSnapshotUrl: 'https://example.com/resume.pdf' });
    await jobService.updateApplicationStatus(application._id, 'shortlisted', owner.user._id, '', { company: owner.company._id }, 'applied');

    await expect(interviewService.scheduleInterview({
      targetType: 'Application',
      targetId: application._id,
      scheduledAt: new Date(Date.now() + 86400000),
    }, other.user._id, { company: other.company._id }, other.user)).rejects.toThrow(ApiError);
    await expect(Interview.countDocuments({ targetId: application._id })).resolves.toBe(0);
  });
});