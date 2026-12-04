const request = require('supertest');
const app = require('../../src/app');
const Project = require('../../src/models/Project');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Project API', () => {
  it('creates a project for an authorized user', async () => {
    const { user } = await createUser({ role: 'mentor' });

    const response = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', authHeader(user))
      .send({ title: 'Portfolio refresh', description: 'Update the student portfolio.' });

    expect(response.status).toBe(201);
    expect(response.body.data.title).toBe('Portfolio refresh');

    const project = await Project.findById(response.body.data._id);
    expect(project.owner.toString()).toBe(user._id.toString());
  });
});
