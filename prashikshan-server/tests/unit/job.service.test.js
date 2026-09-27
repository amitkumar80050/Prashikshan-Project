const jobService = require('../../src/modules/jobs/job.service');
const { createCompanyWithHR } = require('../factories');
const ApiError = require('../../src/shared/ApiError');

describe('job.service', () => {
  it('creates a job under the company with the given postedBy HR id', async () => {
    const { company, hr } = await createCompanyWithHR();

    const job = await jobService.createJob(company._id, hr._id, {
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
    const job = await jobService.createJob(company._id, hr._id, {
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
});