const request = require('supertest');
const app = require('../../src/app');
const Chat = require('../../src/models/Chat');
const Message = require('../../src/models/Message');
const ProjectTeam = require('../../src/models/ProjectTeam');
const Notification = require('../../src/models/Notification');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Chat & Communication Module API (Module 28)', () => {
  it('manages 1-on-1, group, and team chats with search, attachments, read receipts, and strict authorization', async () => {
    const { user: userA } = await createUser({ role: 'student', firstName: 'Alice', lastName: 'Student' });
    const { user: userB } = await createUser({ role: 'student', firstName: 'Bob', lastName: 'Collaborator' });
    const { user: userC } = await createUser({ role: 'student', firstName: 'Charlie', lastName: 'Peer' });
    const { user: outsider } = await createUser({ role: 'student', firstName: 'Oscar', lastName: 'Outsider' });

    // 1. Direct Chat creation
    const directRes = await request(app)
      .post('/api/v1/chats/direct')
      .set('Authorization', authHeader(userA))
      .send({ userId: userB._id.toString() });

    expect(directRes.status).toBe(201);
    expect(directRes.body.data.type).toBe('direct');
    expect(directRes.body.data.participants.length).toBe(2);
    const directChatId = directRes.body.data._id;

    // Idempotent direct chat
    const directResAgain = await request(app)
      .post('/api/v1/chats/direct')
      .set('Authorization', authHeader(userA))
      .send({ userId: userB._id.toString() });
    expect(directResAgain.status).toBe(201);
    expect(directResAgain.body.data._id.toString()).toBe(directChatId.toString());

    // Validation: cannot chat with oneself
    const selfChat = await request(app)
      .post('/api/v1/chats/direct')
      .set('Authorization', authHeader(userA))
      .send({ userId: userA._id.toString() });
    expect(selfChat.status).toBe(400);

    // 2. Group Chat creation & validation
    const invalidGroup = await request(app)
      .post('/api/v1/chats/group')
      .set('Authorization', authHeader(userA))
      .send({ title: '', participantIds: [userB._id.toString()] });
    expect(invalidGroup.status).toBe(400);

    const groupRes = await request(app)
      .post('/api/v1/chats/group')
      .set('Authorization', authHeader(userA))
      .send({
        title: 'Fullstack Capstone Alpha',
        participantIds: [userB._id.toString(), userC._id.toString()],
      });
    expect(groupRes.status).toBe(201);
    expect(groupRes.body.data.type).toBe('group');
    expect(groupRes.body.data.title).toBe('Fullstack Capstone Alpha');
    expect(groupRes.body.data.participants.length).toBe(3);
    const groupChatId = groupRes.body.data._id;

    // 3. Team Chat: create a ProjectTeam and link a chat room
    const team = await ProjectTeam.create({
      name: 'Engineers of Tomorrow',
      description: 'Capstone project team',
      createdBy: userA._id,
      leader: userA._id,
      members: [{ user: userA._id, role: 'leader' }, { user: userB._id, role: 'member' }],
    });

    const teamChatRes = await request(app)
      .post(`/api/v1/chats/team/${team._id}`)
      .set('Authorization', authHeader(userA));
    expect(teamChatRes.status).toBe(201);
    expect(teamChatRes.body.data.type).toBe('team');
    expect(teamChatRes.body.data.title).toContain('Engineers of Tomorrow');
    const teamChatId = teamChatRes.body.data._id;

    // Outsider cannot create/join team chat
    const outsiderTeamChat = await request(app)
      .post(`/api/v1/chats/team/${team._id}`)
      .set('Authorization', authHeader(outsider));
    expect(outsiderTeamChat.status).toBe(403);

    // 4. Message sending with validation & attachments
    // Reject empty message
    const emptyMsg = await request(app)
      .post(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(userA))
      .send({ content: '   ' });
    expect(emptyMsg.status).toBe(400);

    // Reject message exceeding 5000 chars
    const hugeMsg = await request(app)
      .post(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(userA))
      .send({ content: 'A'.repeat(5001) });
    expect(hugeMsg.status).toBe(400);

    // Send valid message with clientMsgId (idempotency) and attachment
    const sendRes = await request(app)
      .post(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(userA))
      .send({
        content: 'Hey Bob, check out the project blueprint!',
        clientMsgId: 'client-msg-uuid-1234',
        attachment: {
          name: 'blueprint.pdf',
          url: 'https://res.cloudinary.com/demo/image/upload/sample.pdf',
          size: 1048576,
          mimeType: 'application/pdf',
        },
      });
    expect(sendRes.status).toBe(201);
    expect(sendRes.body.data.content).toBe('Hey Bob, check out the project blueprint!');
    expect(sendRes.body.data.attachment.name).toBe('blueprint.pdf');
    const msgId = sendRes.body.data._id;

    // Duplicate prevention: resending with same clientMsgId returns existing message
    const dupRes = await request(app)
      .post(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(userA))
      .send({
        content: 'Hey Bob, check out the project blueprint!',
        clientMsgId: 'client-msg-uuid-1234',
      });
    expect(dupRes.status).toBe(201);
    expect(dupRes.body.data._id.toString()).toBe(msgId.toString());

    // 5. Mentions in messages
    const mentionMsg = await request(app)
      .post(`/api/v1/chats/${groupChatId}/messages`)
      .set('Authorization', authHeader(userA))
      .send({
        content: 'Hello team, especially @Charlie for the frontend!',
        mentions: [userC._id.toString()],
      });
    expect(mentionMsg.status).toBe(201);

    // Verify mention notification was created for userC
    const notice = await Notification.findOne({
      recipient: userC._id,
      type: 'mention',
    });
    expect(notice).not.toBeNull();
    expect(notice.title).toContain('mentioned you');

    // 6. Security / Authorization: Outsider CANNOT read or write
    const outsiderRead = await request(app)
      .get(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(outsider));
    expect(outsiderRead.status).toBe(403);

    const outsiderWrite = await request(app)
      .post(`/api/v1/chats/${directChatId}/messages`)
      .set('Authorization', authHeader(outsider))
      .send({ content: 'I am not invited!' });
    expect(outsiderWrite.status).toBe(403);

    // 7. Message Search
    // Within conversation
    const searchInChat = await request(app)
      .get(`/api/v1/chats/${directChatId}/messages?search=blueprint`)
      .set('Authorization', authHeader(userB));
    expect(searchInChat.status).toBe(200);
    expect(searchInChat.body.data.length).toBe(1);
    expect(searchInChat.body.data[0].content).toContain('blueprint');

    // Global search across user's chats
    const globalSearch = await request(app)
      .get('/api/v1/chats/messages/search?q=blueprint')
      .set('Authorization', authHeader(userB));
    expect(globalSearch.status).toBe(200);
    expect(globalSearch.body.data.length).toBe(1);
    expect(globalSearch.body.data[0].content).toContain('blueprint');

    // 8. Read receipts
    const markReadRes = await request(app)
      .patch(`/api/v1/chats/${directChatId}/read`)
      .set('Authorization', authHeader(userB));
    expect(markReadRes.status).toBe(200);

    const updatedMsg = await Message.findById(msgId);
    expect(updatedMsg.readBy.some((r) => r.user.toString() === userB._id.toString())).toBe(true);

    // 9. List user's chats
    const myChats = await request(app)
      .get('/api/v1/chats')
      .set('Authorization', authHeader(userA));
    expect(myChats.status).toBe(200);
    expect(myChats.body.data.length).toBeGreaterThanOrEqual(3);
  });
});
