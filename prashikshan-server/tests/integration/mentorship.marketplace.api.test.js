const request = require('supertest');
const app = require('../../src/app');
const Mentor = require('../../src/models/Mentor');
const MentorshipSession = require('../../src/models/MentorshipSession');
const Review = require('../../src/models/Review');
const { createUser, createStudent } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Mentorship Marketplace API', () => {
  let mentorUser;
  let mentorProfile;
  let studentUser;
  let otherStudentUser;
  let adminUser;

  beforeEach(async () => {
    // Create mentor user & mentor profile
    const mentorRes = await createUser({
      role: 'mentor',
      firstName: 'Dr. Priya',
      lastName: 'Sharma',
    });
    mentorUser = mentorRes.user;

    mentorProfile = await Mentor.create({
      user: mentorUser._id,
      designation: 'Staff AI Engineer',
      department: 'Computer Science',
      expertise: ['AI / ML', 'Python', 'System Design'],
      bio: 'Over 12 years of industry experience building large-scale distributed systems and machine learning pipelines.',
      experienceYears: 12,
      maxStudentsCapacity: 10,
      availability: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00' }, // Monday
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00' }, // Tuesday
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00' }, // Wednesday
        { dayOfWeek: 4, startTime: '09:00', endTime: '18:00' }, // Thursday
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00' }, // Friday
        { dayOfWeek: 6, startTime: '09:00', endTime: '18:00' }, // Saturday
        { dayOfWeek: 0, startTime: '09:00', endTime: '18:00' }, // Sunday
      ],
      isAvailable: true,
      isActive: true,
      rating: 0,
      totalReviews: 0,
    });

    // Create student users
    const studentRes = await createStudent({ firstName: 'Aman', lastName: 'Gupta' });
    studentUser = studentRes.user;

    const otherStudentRes = await createStudent({ firstName: 'Rohan', lastName: 'Verma' });
    otherStudentUser = otherStudentRes.user;

    // Create admin user
    const adminRes = await createUser({ role: 'super_admin', firstName: 'Admin', lastName: 'Root' });
    adminUser = adminRes.user;
  });

  describe('GET /api/v1/mentors/marketplace', () => {
    it('returns available mentors matching search keywords and expertise filters', async () => {
      const response = await request(app)
        .get('/api/v1/mentors/marketplace?search=Sharma&expertise=Python')
        .set('Authorization', authHeader(studentUser));

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].designation).toBe('Staff AI Engineer');
      expect(response.body.data[0].expertise).toContain('Python');
    });

    it('returns empty array when search query does not match', async () => {
      const response = await request(app)
        .get('/api/v1/mentors/marketplace?search=NonExistentMentorName')
        .set('Authorization', authHeader(studentUser));

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/v1/mentors/:mentorId', () => {
    it('returns detailed mentor profile with bio, availability, and reviews', async () => {
      const response = await request(app)
        .get(`/api/v1/mentors/${mentorProfile._id}`)
        .set('Authorization', authHeader(studentUser));

      expect(response.status).toBe(200);
      expect(response.body.data._id.toString()).toBe(mentorProfile._id.toString());
      expect(response.body.data.user.firstName).toBe('Dr. Priya');
      expect(response.body.data.availability).toHaveLength(7);
    });

    it('returns 404 for non-existent mentor profile', async () => {
      const response = await request(app)
        .get('/api/v1/mentors/507f1f77bcf86cd799439011')
        .set('Authorization', authHeader(studentUser));

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/v1/mentors/sessions/book', () => {
    it('prevents self-booking by mentor', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(11, 0, 0, 0);

      const response = await request(app)
        .post('/api/v1/mentors/sessions/book')
        .set('Authorization', authHeader(mentorUser))
        .send({
          mentorId: mentorProfile._id,
          scheduledAt: tomorrow.toISOString(),
          durationMinutes: 45,
          agenda: 'Self guidance',
        });

      // Role check: mentors cannot book through this endpoint
      expect([400, 403]).toContain(response.status);
    });

    it('rejects booking in the past', async () => {
      const pastDate = new Date(Date.now() - 3600000);

      const response = await request(app)
        .post('/api/v1/mentors/sessions/book')
        .set('Authorization', authHeader(studentUser))
        .send({
          mentorId: mentorProfile._id,
          scheduledAt: pastDate.toISOString(),
          durationMinutes: 30,
        });

      expect(response.status).toBe(400);
    });

    it('books a future session successfully and prevents double booking', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 2);
      futureDate.setHours(11, 0, 0, 0);

      // 1. First booking should succeed
      const firstBooking = await request(app)
        .post('/api/v1/mentors/sessions/book')
        .set('Authorization', authHeader(studentUser))
        .send({
          mentorId: mentorProfile._id,
          scheduledAt: futureDate.toISOString(),
          durationMinutes: 45,
          agenda: 'Review system design architectures for capstone project',
        });

      expect(firstBooking.status).toBe(201);
      expect(firstBooking.body.data.status).toBe('scheduled');
      expect(firstBooking.body.data.agenda).toContain('system design');

      // 2. Overlapping booking attempt at the same slot by another student should conflict (409)
      const overlapBooking = await request(app)
        .post('/api/v1/mentors/sessions/book')
        .set('Authorization', authHeader(otherStudentUser))
        .send({
          mentorId: mentorProfile._id,
          scheduledAt: futureDate.toISOString(),
          durationMinutes: 30,
          agenda: 'Overlapping request',
        });

      expect(overlapBooking.status).toBe(409);
    });
  });

  describe('Reviews & Ratings Workflow', () => {
    it('blocks ineligible students who have not had a session from reviewing', async () => {
      const response = await request(app)
        .post(`/api/v1/mentors/${mentorProfile._id}/reviews`)
        .set('Authorization', authHeader(studentUser))
        .send({
          rating: 5,
          comment: 'Great mentor even though we never met!',
        });

      expect(response.status).toBe(403);
      expect(response.body.message).toContain('eligible');
    });

    it('validates rating range (must be between 1 and 5)', async () => {
      const response = await request(app)
        .post(`/api/v1/mentors/${mentorProfile._id}/reviews`)
        .set('Authorization', authHeader(studentUser))
        .send({
          rating: 10, // Invalid rating
          comment: 'Super awesome guidance and advice!',
        });

      expect(response.status).toBe(400);
    });

    it('allows student with completed session to submit review and updates mentor rating', async () => {
      // 1. Seed a completed session between student and mentor
      const completedSession = await MentorshipSession.create({
        mentor: mentorUser._id,
        mentee: studentUser._id,
        scheduledAt: new Date(Date.now() - 86400000),
        durationMinutes: 45,
        agenda: 'Mock interview & portfolio review',
        status: 'completed',
        notes: 'Great problem solving capability, recommended further graph practice.',
      });

      // 2. Check review eligibility endpoint
      const eligibility = await request(app)
        .get(`/api/v1/mentors/${mentorProfile._id}/review-eligibility`)
        .set('Authorization', authHeader(studentUser));

      expect(eligibility.status).toBe(200);
      expect(eligibility.body.data.isEligible).toBe(true);

      // 3. Post review
      const reviewRes = await request(app)
        .post(`/api/v1/mentors/${mentorProfile._id}/reviews`)
        .set('Authorization', authHeader(studentUser))
        .send({
          rating: 5,
          comment: 'Incredible mentor! Clarified distributed cache and index trade-offs with real examples.',
          strengths: ['System Design', 'Clear Communication'],
        });

      expect(reviewRes.status).toBe(201);
      expect(reviewRes.body.data.rating).toBe(5);

      // Verify mentor record updated
      const updatedMentor = await Mentor.findById(mentorProfile._id);
      expect(updatedMentor.rating).toBe(5);
      expect(updatedMentor.totalReviews).toBe(1);

      // 4. Verify duplicate review is rejected
      const duplicateRes = await request(app)
        .post(`/api/v1/mentors/${mentorProfile._id}/reviews`)
        .set('Authorization', authHeader(studentUser))
        .send({
          rating: 4,
          comment: 'Submitting a second review...',
        });

      expect(duplicateRes.status).toBe(409);

      // 5. Test moderation: admin can moderate the review
      const reviewId = reviewRes.body.data._id;
      const moderateRes = await request(app)
        .patch(`/api/v1/mentors/reviews/${reviewId}/moderate`)
        .set('Authorization', authHeader(adminUser))
        .send({ isApproved: false });

      expect(moderateRes.status).toBe(200);

      // When review is hidden, mentor stats recalculate
      const mentorAfterModeration = await Mentor.findById(mentorProfile._id);
      expect(mentorAfterModeration.totalReviews).toBe(0);
    });
  });
});
