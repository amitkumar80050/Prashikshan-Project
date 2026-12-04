const request = require('supertest');
const app = require('../../src/app');
const AlumniProfile = require('../../src/models/AlumniProfile');
const AlumniConnection = require('../../src/models/AlumniConnection');
const AlumniReferral = require('../../src/models/AlumniReferral');
const AlumniReferralRequest = require('../../src/models/AlumniReferralRequest');
const AlumniStory = require('../../src/models/AlumniStory');
const College = require('../../src/models/College');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Alumni Module API (Module 32)', () => {
  it('covers alumni directory, strict visibility enforcement, connections, job referrals, and success stories', async () => {
    // 1. Create Colleges
    const collegeA = await College.create({
      name: 'Delhi Technological University',
      code: 'DTU-' + Date.now(),
      type: 'government',
    });

    const collegeB = await College.create({
      name: 'BITS Pilani',
      code: 'BITS-' + Date.now(),
      type: 'private',
    });

    // 2. Create Users
    const { user: alumniA } = await createUser({
      role: 'alumni',
      firstName: 'Aarav',
      lastName: 'Sharma',
      college: collegeA._id,
    });

    const { user: alumniB } = await createUser({
      role: 'alumni',
      firstName: 'Pooja',
      lastName: 'Iyer',
      college: collegeA._id,
    });

    const { user: alumniPrivateUser } = await createUser({
      role: 'alumni',
      firstName: 'Rohan',
      lastName: 'Gupta',
      college: collegeA._id,
    });

    const { user: studentSameCollege } = await createUser({
      role: 'student',
      firstName: 'Kabir',
      lastName: 'Verma',
      college: collegeA._id,
    });

    const { user: studentOtherCollege } = await createUser({
      role: 'student',
      firstName: 'Sneha',
      lastName: 'Reddy',
      college: collegeB._id,
    });

    // 3. Create Alumni Profiles with various visibility settings
    // Profile 1: Public visibility, referrals & mentorship available
    const profilePublic = await AlumniProfile.create({
      user: alumniA._id,
      college: collegeA._id,
      degree: 'B.Tech Computer Engineering',
      graduationYear: 2021,
      currentCompany: 'Google India',
      currentDesignation: 'Senior Software Engineer',
      industry: 'Technology',
      skills: ['Distributed Systems', 'Go', 'Kubernetes'],
      visibility: 'public',
      showEmail: false,
      mentorshipAvailable: true,
      referralsAvailable: true,
    });

    // Profile 2: College-only visibility
    const profileCollegeOnly = await AlumniProfile.create({
      user: alumniB._id,
      college: collegeA._id,
      degree: 'B.Tech Information Technology',
      graduationYear: 2022,
      currentCompany: 'Microsoft',
      currentDesignation: 'Cloud Solution Architect',
      industry: 'Cloud Computing',
      skills: ['Azure', 'C#', '.NET Core'],
      visibility: 'college_only',
      showEmail: true,
    });

    // Profile 3: Private visibility
    const profilePrivate = await AlumniProfile.create({
      user: alumniPrivateUser._id,
      college: collegeA._id,
      degree: 'B.Tech Mechanical Engineering',
      graduationYear: 2020,
      currentCompany: 'Tesla',
      currentDesignation: 'Robotics Engineer',
      visibility: 'private',
    });

    // 4. Test Directory Listing & Visibility Rules
    // Same college student searches directory
    const dirResSame = await request(app)
      .get('/api/v1/alumni/directory')
      .set('Authorization', authHeader(studentSameCollege));

    expect(dirResSame.status).toBe(200);
    const returnedIdsSame = dirResSame.body.profiles.map((p) => p._id.toString());
    expect(returnedIdsSame).toContain(profilePublic._id.toString());
    expect(returnedIdsSame).toContain(profileCollegeOnly._id.toString());
    // Private profile must NEVER be returned in directory
    expect(returnedIdsSame).not.toContain(profilePrivate._id.toString());

    // Other college student searches directory
    const dirResOther = await request(app)
      .get('/api/v1/alumni/directory')
      .set('Authorization', authHeader(studentOtherCollege));

    expect(dirResOther.status).toBe(200);
    const returnedIdsOther = dirResOther.body.profiles.map((p) => p._id.toString());
    expect(returnedIdsOther).toContain(profilePublic._id.toString());
    // College-only profile MUST NOT be visible to student from different college
    expect(returnedIdsOther).not.toContain(profileCollegeOnly._id.toString());
    expect(returnedIdsOther).not.toContain(profilePrivate._id.toString());

    // 5. Test Directory Filtering by Company and Skills
    const searchRes = await request(app)
      .get('/api/v1/alumni/directory?currentCompany=Google&skills=Kubernetes')
      .set('Authorization', authHeader(studentSameCollege));

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.profiles.length).toBeGreaterThanOrEqual(1);
    expect(searchRes.body.profiles[0].currentCompany).toBe('Google India');

    // 6. Test Single Profile View & Access Control
    // Other college student tries to access college_only profile -> 403 Forbidden
    const forbiddenRes = await request(app)
      .get(`/api/v1/alumni/profiles/${profileCollegeOnly._id}`)
      .set('Authorization', authHeader(studentOtherCollege));
    expect(forbiddenRes.status).toBe(403);

    // Same college student views college_only profile -> 200 OK
    const allowedRes = await request(app)
      .get(`/api/v1/alumni/profiles/${profileCollegeOnly._id}`)
      .set('Authorization', authHeader(studentSameCollege));
    expect(allowedRes.status).toBe(200);
    expect(allowedRes.body.data.currentCompany).toBe('Microsoft');

    // Private profile access by student -> 403 Forbidden
    const privateRes = await request(app)
      .get(`/api/v1/alumni/profiles/${profilePrivate._id}`)
      .set('Authorization', authHeader(studentSameCollege));
    expect(privateRes.status).toBe(403);

    // 7. Test Connection Requests Workflow
    // Student sends connection request to Alumni A
    const connectRes = await request(app)
      .post('/api/v1/alumni/connections')
      .set('Authorization', authHeader(studentSameCollege))
      .send({
        recipientId: alumniA._id,
        message: 'Hi Aarav, I would love to connect and learn about distributed systems!',
      });

    expect(connectRes.status).toBe(201);
    expect(connectRes.body.data.status).toBe('pending');
    const connectionId = connectRes.body.data._id;

    // Duplicate connection request prevention
    const duplicateRes = await request(app)
      .post('/api/v1/alumni/connections')
      .set('Authorization', authHeader(studentSameCollege))
      .send({ recipientId: alumniA._id });
    expect(duplicateRes.status).toBe(400);

    // Alumni A views incoming requests
    const myConnsRes = await request(app)
      .get('/api/v1/alumni/connections?status=pending')
      .set('Authorization', authHeader(alumniA));
    expect(myConnsRes.status).toBe(200);
    expect(myConnsRes.body.data.length).toBeGreaterThanOrEqual(1);

    // Alumni A accepts request
    const acceptRes = await request(app)
      .patch(`/api/v1/alumni/connections/${connectionId}`)
      .set('Authorization', authHeader(alumniA))
      .send({ action: 'accept' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.status).toBe('accepted');

    // 8. Test Job Referrals Workflow
    // Alumni A posts a job referral opportunity
    const postReferralRes = await request(app)
      .post('/api/v1/alumni/referrals')
      .set('Authorization', authHeader(alumniA))
      .send({
        companyName: 'Google India',
        jobTitle: 'Software Engineer - Backend Cloud',
        jobId: 'REQ-GOOGLE-2026',
        jobUrl: 'https://careers.google.com/jobs/12345',
        location: 'Bengaluru / Hyderabad',
        employmentType: 'full_time',
        experienceRequired: '0-2 Years',
        description: 'Referrals open for upcoming university graduates proficient in Go/C++.',
        skillsRequired: ['Go', 'Cloud Architecture', 'Algorithms'],
        referralLimit: 10,
      });

    expect(postReferralRes.status).toBe(201);
    const referralId = postReferralRes.body.data._id;

    // Student applies for referral
    const applyRes = await request(app)
      .post(`/api/v1/alumni/referrals/${referralId}/apply`)
      .set('Authorization', authHeader(studentSameCollege))
      .send({
        fullName: 'Kabir Verma',
        email: 'kabir.verma@dtu.ac.in',
        resumeUrl: 'https://storage.prashikshan.com/resumes/kabir_resume.pdf',
        portfolioUrl: 'https://kabirverma.dev',
        coverNote: 'I have built multiple distributed projects and scored in top 2% in Hackathon 2026.',
      });

    expect(applyRes.status).toBe(201);
    expect(applyRes.body.data.status).toBe('pending');
    const requestId = applyRes.body.data._id;

    // Alumni reviews applicants
    const applicantsRes = await request(app)
      .get(`/api/v1/alumni/referrals/${referralId}/applicants`)
      .set('Authorization', authHeader(alumniA));
    expect(applicantsRes.status).toBe(200);
    expect(applicantsRes.body.data.length).toBe(1);

    // Alumni marks student as referred
    const reviewRes = await request(app)
      .patch(`/api/v1/alumni/referrals/requests/${requestId}`)
      .set('Authorization', authHeader(alumniA))
      .send({
        status: 'referred',
        feedback: 'Great resume and project experience! Submitted internal referral link.',
      });
    expect(reviewRes.status).toBe(200);
    expect(reviewRes.body.data.status).toBe('referred');

    // Student checks their submitted requests
    const studentReqsRes = await request(app)
      .get('/api/v1/alumni/referrals/my-requests')
      .set('Authorization', authHeader(studentSameCollege));
    expect(studentReqsRes.status).toBe(200);
    expect(studentReqsRes.body.data.some((r) => r.status === 'referred')).toBe(true);

    // 9. Test Success Stories & Likes
    // Alumni publishes story
    const storyRes = await request(app)
      .post('/api/v1/alumni/stories')
      .set('Authorization', authHeader(alumniA))
      .send({
        title: 'Cracking Google from Tier-2 College: My Journey',
        summary: 'How consistent coding, open source, and Prashikshan projects changed my career.',
        content: 'Detailed roadmap covering DSA, System Design, and behavioral rounds.',
        tags: ['Interview Prep', 'Career Journey', 'Tech'],
      });

    expect(storyRes.status).toBe(201);
    const storyId = storyRes.body.data._id;

    // Student likes story
    const likeRes = await request(app)
      .post(`/api/v1/alumni/stories/${storyId}/like`)
      .set('Authorization', authHeader(studentSameCollege));
    expect(likeRes.status).toBe(200);
    expect(likeRes.body.data.liked).toBe(true);
    expect(likeRes.body.data.likesCount).toBe(1);
  });
});
