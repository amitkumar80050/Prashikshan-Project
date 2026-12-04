const request = require('supertest');
const app = require('../../src/app');
const Event = require('../../src/models/Event');
const EventRegistration = require('../../src/models/EventRegistration');
const EventFeedback = require('../../src/models/EventFeedback');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Events & Webinars Module API (Module 30)', () => {
  it('handles complete lifecycle: create, list, register, capacity limits, attendance, feedback, and certificates', async () => {
    const { user: organizer } = await createUser({
      role: 'trainer',
      firstName: 'Vikram',
      lastName: 'Organizer',
    });
    const { user: student1 } = await createUser({
      role: 'student',
      firstName: 'Ananya',
      lastName: 'Student',
    });
    const { user: student2 } = await createUser({
      role: 'student',
      firstName: 'Rohan',
      lastName: 'Student2',
    });

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const dayAfter = new Date(Date.now() + 26 * 60 * 60 * 1000);

    // 1. Create a Webinar with capacity 1 to test capacity enforcement
    const createRes = await request(app)
      .post('/api/v1/events')
      .set('Authorization', authHeader(organizer))
      .send({
        title: 'Mastering Full-Stack System Design',
        description: 'Hands-on architectural deep dive with microservices, Redis, and WebSockets.',
        type: 'webinar',
        category: 'technical',
        mode: 'online',
        startDate: tomorrow,
        endDate: dayAfter,
        durationMinutes: 120,
        capacity: 1, // capacity set to 1
        certificateEligible: true,
        tags: ['System Design', 'React', 'Node.js', 'Redis'],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const eventId = createRes.body.data._id;
    expect(createRes.body.data.roomId).toBeDefined();
    expect(createRes.body.data.meetingLink).toContain('meet.jit.si');

    // 2. List Events with filtering
    const listRes = await request(app)
      .get('/api/v1/events?type=webinar&category=technical')
      .set('Authorization', authHeader(student1));

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);
    const foundEvent = listRes.body.data.find((e) => e._id === eventId);
    expect(foundEvent).toBeDefined();
    expect(foundEvent.isRegistered).toBe(false);

    // 3. Student 1 registers for the event
    const regRes = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(student1));

    expect(regRes.status).toBe(201);
    expect(regRes.body.data.status).toBe('registered');

    // Verify event registeredCount updated
    const eventAfterReg = await Event.findById(eventId);
    expect(eventAfterReg.registeredCount).toBe(1);

    // 4. Duplicate registration prevention
    const dupRes = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(student1));

    expect(dupRes.status).toBe(400);
    expect(dupRes.body.message).toContain('already registered');

    // 5. Capacity enforcement: Student 2 tries to register but capacity is full (capacity = 1)
    const fullRes = await request(app)
      .post(`/api/v1/events/${eventId}/register`)
      .set('Authorization', authHeader(student2));

    expect(fullRes.status).toBe(400);
    expect(fullRes.body.message).toContain('maximum capacity');

    // 6. Non-organizer tries to mark attendance -> should be 403 Forbidden
    const unauthAttRes = await request(app)
      .patch(`/api/v1/events/${eventId}/attendance`)
      .set('Authorization', authHeader(student1))
      .send({ attendees: [{ userId: student1._id, status: 'attended' }] });

    expect(unauthAttRes.status).toBe(403);

    // 7. Organizer marks attendance for Student 1
    const attRes = await request(app)
      .patch(`/api/v1/events/${eventId}/attendance`)
      .set('Authorization', authHeader(organizer))
      .send({
        attendees: [
          { userId: student1._id, status: 'attended', notes: 'Active participation in Q&A' },
        ],
      });

    expect(attRes.status).toBe(200);
    expect(attRes.body.data.attendedCount).toBe(1);

    // 8. Student 1 submits Feedback & Rating
    const feedbackRes = await request(app)
      .post(`/api/v1/events/${eventId}/feedback`)
      .set('Authorization', authHeader(student1))
      .send({
        rating: 5,
        comment: 'Incredible session! The system design breakdown was super clear and practical.',
        recommended: true,
      });

    expect(feedbackRes.status).toBe(201);
    expect(feedbackRes.body.data.rating).toBe(5);

    // Verify event averageRating updated
    const eventAfterFeedback = await Event.findById(eventId);
    expect(eventAfterFeedback.averageRating).toBe(5);
    expect(eventAfterFeedback.feedbackCount).toBe(1);

    // 9. Organizer issues verifiable certificates for attended participants
    const certRes = await request(app)
      .post(`/api/v1/events/${eventId}/certificates/issue`)
      .set('Authorization', authHeader(organizer));

    expect(certRes.status).toBe(200);
    expect(certRes.body.data.issuedCount).toBe(1);

    // Verify registration record now links to Certificate
    const updatedReg = await EventRegistration.findOne({
      event: eventId,
      user: student1._id,
    }).populate('certificate');

    expect(updatedReg.certificate).toBeDefined();
    expect(updatedReg.certificate.type).toBe('event_participation');
    expect(updatedReg.certificate.certificateNumber).toContain('PRASH-EVT');

    // 10. Query user registered events (My Registrations)
    const myRegsRes = await request(app)
      .get('/api/v1/events/my-registrations')
      .set('Authorization', authHeader(student1));

    expect(myRegsRes.status).toBe(200);
    expect(myRegsRes.body.data.length).toBeGreaterThanOrEqual(1);
    expect(myRegsRes.body.data[0].event._id.toString()).toBe(eventId.toString());
  });
});
