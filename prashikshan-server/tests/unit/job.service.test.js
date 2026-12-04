const jobService = require('../../src/modules/jobs/job.service');
const { createCompanyWithHR } = require('../factories');
const ApiError = require('../../src/shared/ApiError');

describe('job.service', () => {
  it('creates a job under the company with the given postedBy HR id', async () => {
    const { company, hr } = await createCompanyWithHR();

    const job = await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'Backend Engineer',
      description: 'Node.js role',
      jobType: 'full-time',
      location: 'Remote',
    });

    expect(job.title).toBe('Backend Engineer');
    expect(job.status).toBe('open');
    expect(String(job.company)).toBe(String(company._id));
    expect(String(job.postedBy)).toBe(String(hr._id));
  });

  it('fetches a job with its company populated', async () => {
    const { company, hr } = await createCompanyWithHR();
    const job = await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'QA Engineer',
      description: 'Testing role',
    });

    const fetched = await jobService.getJobById(job._id);
    expect(fetched.company.name).toBe(company.name);
  });

  it('throws 404 for a non-existent job id', async () => {
    const { objectId } = require('../factories');
    await expect(jobService.getJobById(objectId())).rejects.toThrow(ApiError);
  });

  it('filters open jobs by work mode, skills, salary, and experience', async () => {
    const { company, hr } = await createCompanyWithHR();
    await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'Remote React Engineer',
      description: 'Build frontend products',
      status: 'open',
      jobType: 'full-time',
      workMode: 'remote',
      skillsRequired: ['React', 'TypeScript'],
      salaryRange: { min: 600000, max: 1000000 },
      experienceRequired: { min: 0, max: 2 },
    });

    const matching = await jobService.listJobs({
      jobType: 'full-time',
      workMode: 'remote',
      skills: 'React',
      minSalary: '5',
      maxExperience: '2',
    }, { status: 'open' });
    const outsideSalaryRange = await jobService.listJobs({
      workMode: 'remote',
      minSalary: '12',
    }, { status: 'open' });

    expect(matching.items.some((job) => job.title === 'Remote React Engineer')).toBe(true);
    expect(outsideSalaryRange.items.some((job) => job.title === 'Remote React Engineer')).toBe(false);
  });

  it('keeps application ownership server-assigned and rejects duplicates', async () => {
    const { company, hr } = await createCompanyWithHR();
    const { student } = await require('../factories').createStudent({}, { skills: [] });
    const job = await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'Frontend Engineer',
      description: 'Build web applications',
      status: 'open',
    });
    const forgedJobId = require('../factories').objectId();
    const forgedStudentId = require('../factories').objectId();

    const application = await jobService.applyToJob(job._id, student._id, {
      jobId: forgedJobId,
      studentId: forgedStudentId,
      status: 'offered',
      statusHistory: [{ status: 'offered' }],
      resumeSnapshotUrl: 'https://example.com/resume.pdf',
      coverLetter: 'Interested in the role',
    });

    expect(String(application.jobId)).toBe(String(job._id));
    expect(String(application.studentId)).toBe(String(student._id));
    expect(application.status).toBe('applied');
    expect(application.statusHistory.map((event) => event.status)).toEqual(['applied']);
    await expect(jobService.applyToJob(job._id, student._id, {
      resumeSnapshotUrl: 'https://example.com/resume.pdf',
    })).rejects.toThrow(ApiError);
  });

  it('does not allow a different company to view applicants or transfer job ownership', async () => {
    const owner = await createCompanyWithHR();
    const other = await createCompanyWithHR();
    const job = await jobService.createJob({
      company: owner.company._id,
      postedBy: owner.hr._id,
      title: 'Owned job',
      description: 'Private employer posting',
    });

    await expect(jobService.listApplicationsForJob(job._id, {}, { company: other.company._id })).rejects.toThrow(ApiError);

    const updated = await jobService.updateJob(job._id, { company: owner.company._id }, {
      title: 'Updated title',
      company: other.company._id,
      postedBy: other.hr._id,
    });

    expect(String(updated.company)).toBe(String(owner.company._id));
    expect(String(updated.postedBy)).toBe(String(owner.hr._id));
    expect(updated.title).toBe('Updated title');
  });

  it('allows only the application owner to respond to an offer', async () => {
    const { company, hr } = await createCompanyWithHR();
    const { student: applicant } = await require('../factories').createStudent({}, { skills: [] });
    const { student: otherStudent } = await require('../factories').createStudent({}, { skills: [] });
    const job = await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'Platform Engineer',
      description: 'Build platform services',
      status: 'open',
    });
    const application = await jobService.applyToJob(job._id, applicant._id, {
      resumeSnapshotUrl: 'https://example.com/resume.pdf',
    });
    application.status = 'offered';
    await application.save();

    await expect(jobService.respondToOffer(application._id, otherStudent._id, 'accept')).rejects.toThrow(ApiError);
    const result = await jobService.respondToOffer(application._id, applicant._id, 'accept', applicant.user);

    expect(result.status).toBe('offer_accepted');
    expect(String(result.statusHistory.at(-1).changedBy)).toBe(String(applicant.user));
  });

  it('audits valid stage transitions and rejects invalid or stale transitions', async () => {
    const { company, hr } = await createCompanyWithHR();
    const { student } = await require('../factories').createStudent({}, { skills: [] });
    const job = await jobService.createJob({ company: company._id, postedBy: hr._id, title: 'QA Engineer', description: 'Test services' });
    const application = await jobService.applyToJob(job._id, student._id, { resumeSnapshotUrl: 'https://example.com/resume.pdf' });

    const screened = await jobService.updateApplicationStatus(application._id, 'under_review', hr._id, 'Screen started', { company: company._id }, 'applied');
    expect(screened.status).toBe('under_review');
    expect(screened.statusHistory.at(-1).note).toBe('Screen started');
    await expect(jobService.updateApplicationStatus(application._id, 'shortlisted', hr._id, '', { company: company._id }, 'applied')).rejects.toThrow(ApiError);
    await expect(jobService.updateApplicationStatus(application._id, 'placed', hr._id, '', { company: company._id }, 'under_review')).rejects.toThrow(ApiError);
  });

  it('supports recruiter-assigned assessment submission and review', async () => {
    const { company, hr } = await createCompanyWithHR();
    const { student } = await require('../factories').createStudent({}, { skills: [] });
    const job = await jobService.createJob({ company: company._id, postedBy: hr._id, title: 'Frontend Engineer', description: 'Build interfaces' });
    const application = await jobService.applyToJob(job._id, student._id, { resumeSnapshotUrl: 'https://example.com/resume.pdf' });
    const shortlisted = await jobService.updateApplicationStatus(application._id, 'shortlisted', hr._id, '', { company: company._id }, 'applied');
    const assigned = await jobService.assignRecruitmentAssessment(application._id, {
      title: 'UI exercise', instructions: 'Build the provided layout', dueAt: new Date(Date.now() + 86400000),
    }, hr._id, { company: company._id }, shortlisted.status);

    expect(assigned.status).toBe('assessment_pending');
    const submitted = await jobService.submitRecruitmentAssessment(application._id, student._id, {
      submissionUrl: 'https://example.com/submission', userId: student.user,
    });
    expect(submitted.status).toBe('assessment_completed');
    expect(submitted.recruitmentAssessment.status).toBe('submitted');

    const reviewed = await jobService.reviewRecruitmentAssessment(application._id, { score: 88, feedback: 'Strong work' }, hr._id, { company: company._id });
    expect(reviewed.recruitmentAssessment.status).toBe('reviewed');
    expect(reviewed.recruitmentAssessment.score).toBe(88);
  });

  it('returns explainable matching evidence without demographic attributes', async () => {
    const { company, hr } = await createCompanyWithHR();
    const { student } = await require('../factories').createStudent({}, {
      department: 'Computer Science',
      course: 'Software Engineering',
      skills: [{ name: 'React', level: 'advanced', yearsOfExperience: 2 }],
      experience: [{ title: 'Frontend Developer', company: 'Example', startDate: new Date('2024-01-01'), isCurrent: true }],
      education: [{ level: 'undergraduate', institution: 'Example University', fieldOfStudy: 'Computer Science' }],
      gender: 'prefer_not_to_say',
    });
    const job = await jobService.createJob({
      company: company._id,
      postedBy: hr._id,
      title: 'Frontend Engineer',
      department: 'Software',
      description: 'Build interfaces',
      skillsRequired: ['React', 'TypeScript'],
      experienceRequired: { min: 1, max: 3 },
    });
    const application = await jobService.applyToJob(job._id, student._id, { resumeSnapshotUrl: 'https://example.com/resume.pdf' });

    const [match] = await jobService.matchApplicationsForJob(job._id, [application._id], { company: company._id });
    expect(match.aiRankScore).toBeGreaterThan(0);
    expect(match.aiRankDetails.matchedSkills).toEqual(['react']);
    expect(match.aiRankDetails.explanation.length).toBeGreaterThan(0);
    expect(match.studentId.gender).toBeUndefined();
    await expect(jobService.matchApplicationsForJob(job._id, [], { company: require('../factories').objectId() })).rejects.toThrow(ApiError);
  });
});