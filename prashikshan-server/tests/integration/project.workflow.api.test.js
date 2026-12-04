const request = require('supertest');
const app = require('../../src/app');
const Project = require('../../src/models/Project');
const ProjectApplication = require('../../src/models/ProjectApplication');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Live industry project workflow', () => {
  it('forms a team from applications and scopes workspace access to members', async () => {
    const { user: owner } = await createUser({ role: 'mentor' });
    const { user: student } = await createUser({ role: 'student' });
    const { user: outsider } = await createUser({ role: 'student' });

    const createResponse = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', authHeader(owner))
      .send({
        title: 'Industry data dashboard',
        description: 'Build a useful dashboard for a real-world industry reporting workflow.',
        skills: ['React', 'Data visualization'],
        teamSize: 1,
      });
    expect(createResponse.status).toBe(201);
    const projectId = createResponse.body.data._id;

    const publicView = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(outsider));
    expect(publicView.status).toBe(200);
    expect(publicView.body.data.tasks).toHaveLength(0);
    expect(publicView.body.data.teamMemberIds).toHaveLength(0);

    const applicationResponse = await request(app)
      .post(`/api/v1/projects/${projectId}/applications`)
      .set('Authorization', authHeader(student))
      .send({ coverLetter: 'I have experience building React dashboards.' });
    expect(applicationResponse.status).toBe(201);

    const application = await ProjectApplication.findOne({ projectId, studentId: student._id });
    const acceptResponse = await request(app)
      .patch(`/api/v1/projects/${projectId}/applications/${application._id}`)
      .set('Authorization', authHeader(owner))
      .send({ status: 'accepted' });
    expect(acceptResponse.status).toBe(200);
    expect(acceptResponse.body.data.status).toBe('accepted');

    const project = await Project.findById(projectId);
    expect(project.status).toBe('in_progress');
    expect(project.teamMemberIds.map(String)).toContain(student._id.toString());

    const taskResponse = await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(student))
      .send({ title: 'Create dashboard layout' });
    expect(taskResponse.status).toBe(201);
    const taskId = taskResponse.body.data.tasks[0]._id;

    const commentResponse = await request(app)
      .post(`/api/v1/projects/${projectId}/tasks/${taskId}/comments`)
      .set('Authorization', authHeader(student))
      .send({ text: 'I have started the first draft.' });
    expect(commentResponse.status).toBe(201);
    expect(commentResponse.body.data.tasks[0].comments).toHaveLength(1);

    const forbiddenWorkspace = await request(app)
      .get(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(outsider));
    expect(forbiddenWorkspace.status).toBe(403);

    const forbiddenCreate = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', authHeader(student))
      .send({ title: 'Student-created project', description: 'Students cannot publish projects.' });
    expect(forbiddenCreate.status).toBe(403);

    const currentProject = await Project.findById(projectId);
    const reviewResponse = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(owner))
      .send({ status: 'review', expectedUpdatedAt: currentProject.updatedAt.toISOString() });
    expect(reviewResponse.status).toBe(200);

    const evaluationResponse = await request(app)
      .post(`/api/v1/projects/${projectId}/evaluation`)
      .set('Authorization', authHeader(owner))
      .send({
        score: 92,
        feedback: 'Thoughtful solution and good teamwork.',
        strengths: ['Clear communication'],
        improvements: ['Add deployment tests'],
      });
    expect(evaluationResponse.status).toBe(200);
    expect(evaluationResponse.body.data.status).toBe('completed');
    expect(evaluationResponse.body.data.evaluation.score).toBe(92);
    expect(evaluationResponse.body.data.statusHistory.map((entry) => entry.to)).toEqual(
      expect.arrayContaining(['open', 'in_progress', 'review', 'completed'])
    );
  });

  it('rejects stale task updates and invalid project status transitions', async () => {
    const { user: owner } = await createUser({ role: 'mentor' });
    const createResponse = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', authHeader(owner))
      .send({
        title: 'Status transition review',
        description: 'A project used to test status transitions and conflict responses.',
      });
    const projectId = createResponse.body.data._id;

    const invalidTransition = await request(app)
      .patch(`/api/v1/projects/${projectId}`)
      .set('Authorization', authHeader(owner))
      .send({ status: 'completed' });
    expect(invalidTransition.status).toBe(400);

    const taskResponse = await request(app)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Authorization', authHeader(owner))
      .send({ title: 'Resolve stale edit' });
    const taskId = taskResponse.body.data.tasks[0]._id;

    const staleEdit = await request(app)
      .patch(`/api/v1/projects/${projectId}/tasks/${taskId}`)
      .set('Authorization', authHeader(owner))
      .send({ title: 'Outdated task title', expectedUpdatedAt: '2000-01-01T00:00:00.000Z' });
    expect(staleEdit.status).toBe(409);
  });
});
