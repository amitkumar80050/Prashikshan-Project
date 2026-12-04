const request = require('supertest');
const app = require('../../src/app');
const ProjectTeam = require('../../src/models/ProjectTeam');
const Task = require('../../src/models/Task');
const TeamMessage = require('../../src/models/TeamMessage');
const TeamFile = require('../../src/models/TeamFile');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Team Collaboration Module API', () => {
  it('creates team, restricts non-members, adds members with unique validation, and manages tasks & chat', async () => {
    const { user: leader } = await createUser({ role: 'student', firstName: 'Alice', lastName: 'Leader' });
    const { user: member } = await createUser({ role: 'student', firstName: 'Bob', lastName: 'Member' });
    const { user: outsider } = await createUser({ role: 'student', firstName: 'Charlie', lastName: 'Outsider' });

    // 1. Create team
    const createRes = await request(app)
      .post('/api/v1/teams')
      .set('Authorization', authHeader(leader))
      .send({
        name: 'AI Innovation Squad',
        description: 'Building AI tools for modern career development',
        tags: ['AI', 'React', 'Node'],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.name).toBe('AI Innovation Squad');
    expect(createRes.body.data.leader._id.toString()).toBe(leader._id.toString());
    const teamId = createRes.body.data._id;

    // 2. Acceptance Criteria: Non-members CANNOT access team resources
    const outsiderAccess = await request(app)
      .get(`/api/v1/teams/${teamId}`)
      .set('Authorization', authHeader(outsider));
    expect(outsiderAccess.status).toBe(403);
    expect(outsiderAccess.body.message).toContain('Non-members cannot access team resources');

    // 3. Add Bob as member
    const addMemberRes = await request(app)
      .post(`/api/v1/teams/${teamId}/members`)
      .set('Authorization', authHeader(leader))
      .send({ email: member.email, role: 'member' });
    expect(addMemberRes.status).toBe(201);
    expect(addMemberRes.body.data.members.length).toBe(2);

    // 4. Validation: Membership uniqueness - cannot add same member twice
    const duplicateAdd = await request(app)
      .post(`/api/v1/teams/${teamId}/members`)
      .set('Authorization', authHeader(leader))
      .send({ email: member.email, role: 'member' });
    expect(duplicateAdd.status).toBe(409);

    // 5. Member Bob can now access team
    const bobAccess = await request(app)
      .get(`/api/v1/teams/${teamId}`)
      .set('Authorization', authHeader(member));
    expect(bobAccess.status).toBe(200);
    expect(bobAccess.body.data.name).toBe('AI Innovation Squad');

    // 6. Create Task
    const taskRes = await request(app)
      .post(`/api/v1/teams/${teamId}/tasks`)
      .set('Authorization', authHeader(leader))
      .send({
        title: 'Design Architecture Schema',
        description: 'Create detailed diagrams and endpoints',
        priority: 'high',
        status: 'todo',
        assignee: member._id,
      });
    expect(taskRes.status).toBe(201);
    expect(taskRes.body.data.title).toBe('Design Architecture Schema');
    expect(taskRes.body.data.assignee._id.toString()).toBe(member._id.toString());
    const taskId = taskRes.body.data._id;

    // 7. Update / Move Task (Kanban transition)
    const moveRes = await request(app)
      .patch(`/api/v1/teams/${teamId}/tasks/${taskId}/move`)
      .set('Authorization', authHeader(member))
      .send({ status: 'in_progress', targetOrder: 1 });
    expect(moveRes.status).toBe(200);
    expect(moveRes.body.data.status).toBe('in_progress');

    // 8. Add Comment to task
    const commentRes = await request(app)
      .post(`/api/v1/teams/${teamId}/tasks/${taskId}/comments`)
      .set('Authorization', authHeader(member))
      .send({ text: 'I started drafting the OpenAPI specs!' });
    expect(commentRes.status).toBe(201);
    expect(commentRes.body.data.comments.length).toBe(1);
    expect(commentRes.body.data.comments[0].text).toBe('I started drafting the OpenAPI specs!');

    // 9. Send Team Message (Chat)
    const chatRes = await request(app)
      .post(`/api/v1/teams/${teamId}/messages`)
      .set('Authorization', authHeader(member))
      .send({ content: 'Hey team, let us sync today at 4pm!' });
    expect(chatRes.status).toBe(201);
    expect(chatRes.body.data.content).toBe('Hey team, let us sync today at 4pm!');

    // 10. List Messages
    const listMessagesRes = await request(app)
      .get(`/api/v1/teams/${teamId}/messages`)
      .set('Authorization', authHeader(leader));
    expect(listMessagesRes.status).toBe(200);
    expect(listMessagesRes.body.data.length).toBeGreaterThanOrEqual(1);

    // 11. Outsider cannot access tasks or chat
    const outsiderTasks = await request(app)
      .get(`/api/v1/teams/${teamId}/tasks`)
      .set('Authorization', authHeader(outsider));
    expect(outsiderTasks.status).toBe(403);

    const outsiderChat = await request(app)
      .get(`/api/v1/teams/${teamId}/messages`)
      .set('Authorization', authHeader(outsider));
    expect(outsiderChat.status).toBe(403);
  });
});
