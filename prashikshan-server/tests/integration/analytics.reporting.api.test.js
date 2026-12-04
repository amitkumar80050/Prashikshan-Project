const request = require('supertest');
const app = require('../../src/app');
const College = require('../../src/models/College');
const Company = require('../../src/models/Company');
const Student = require('../../src/models/Student');
const Job = require('../../src/models/Job');
const HR = require('../../src/models/HR');
const Application = require('../../src/models/Application');
const Course = require('../../src/models/Course');
const CourseProgress = require('../../src/models/CourseProgress');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Analytics & Reporting Module API (Module 36)', () => {
  it('covers role-scoped insights, date filtering, defined source metadata, and secure export', async () => {
    // 1. Setup College, Company, and Users
    const college = await College.create({
      name: 'Delhi Technological University',
      code: 'DTU-' + Date.now(),
      type: 'government',
    });

    const company = await Company.create({
      name: 'Apex Analytics Corp',
      registrationNumber: 'REG-ANALYTICS-' + Date.now(),
      industry: 'Data & Analytics',
      isVerified: true,
      createdBy: college._id,
    });

    const { user: studentUser } = await createUser({
      role: 'student',
      firstName: 'Rahul',
      lastName: 'Sharma',
      college: college._id,
    });

    const student = await Student.create({
      user: studentUser._id,
      college: college._id,
      enrollmentNumber: 'ENR-' + Date.now(),
      department: 'Computer Science',
      year: 4,
      cgpa: 8.9,
    });

    const { user: collegeAdmin } = await createUser({
      role: 'college_admin',
      firstName: 'Dr. Suresh',
      lastName: 'Mehta',
      college: college._id,
    });

    const { user: hrUser } = await createUser({
      role: 'company_hr',
      firstName: 'Anjali',
      lastName: 'Deshmukh',
      company: company._id,
    });

    const hr = await HR.create({
      user: hrUser._id,
      company: company._id,
      role: 'admin_hr',
    });

    // 2. Setup Job, Application, and Course Progress
    const job = await Job.create({
      company: company._id,
      collegeId: college._id,
      postedBy: hr._id,
      title: 'Senior Data Analyst',
      description: 'Analyze enterprise metrics and customer behavior.',
      skillsRequired: ['Python', 'SQL', 'Tableau'],
      salaryRange: { min: 800000, max: 1200000, currency: 'INR' },
      status: 'open',
    });

    await Application.create({
      studentId: student._id,
      jobId: job._id,
      status: 'offer_accepted',
    });

    const course = await Course.create({
      title: 'Advanced Predictive Analytics',
      description: 'Machine learning for predictive modeling.',
      category: 'data_science',
      status: 'published',
      isPublished: true,
      trainerId: collegeAdmin._id,
      createdBy: collegeAdmin._id,
    });

    await CourseProgress.create({
      studentId: student._id,
      courseId: course._id,
      percentComplete: 100,
      completedAt: new Date(),
    });

    // 3. Test Student Performance Analytics (Role: Student)
    const studentRes = await request(app)
      .get('/api/v1/analytics/student/performance')
      .set('Authorization', authHeader(studentUser));

    expect(studentRes.status).toBe(200);
    expect(studentRes.body.success).toBe(true);
    expect(studentRes.body.data.summary.coursesCompleted).toBeGreaterThanOrEqual(1);
    expect(studentRes.body.data.summary.jobApplications).toBeGreaterThanOrEqual(1);
    expect(studentRes.body.data.meta).toBeDefined();
    expect(studentRes.body.data.meta.source).toContain('Student');

    // 4. Test Placement Analytics (Role: College Admin)
    const placementRes = await request(app)
      .get('/api/v1/analytics/placements')
      .set('Authorization', authHeader(collegeAdmin));

    expect(placementRes.status).toBe(200);
    expect(placementRes.body.success).toBe(true);
    expect(placementRes.body.data.summary.totalApplications).toBeGreaterThanOrEqual(1);
    expect(placementRes.body.data.summary.totalPlaced).toBeGreaterThanOrEqual(1);
    expect(placementRes.body.data.meta).toBeDefined();
    expect(placementRes.body.data.meta.scope).toBeDefined();

    // 5. Test Company Recruitment Analytics (Role: Company HR)
    const companyRes = await request(app)
      .get('/api/v1/analytics/company')
      .set('Authorization', authHeader(hrUser));

    expect(companyRes.status).toBe(200);
    expect(companyRes.body.success).toBe(true);
    expect(companyRes.body.data.summary.totalJobPostings).toBeGreaterThanOrEqual(1);
    expect(companyRes.body.data.summary.companyName).toBe('Apex Analytics Corp');

    // 6. Test Export Endpoint (CSV format)
    const exportRes = await request(app)
      .get('/api/v1/analytics/export?type=placements&format=csv')
      .set('Authorization', authHeader(collegeAdmin));

    expect(exportRes.status).toBe(200);
    expect(exportRes.headers['content-type']).toContain('text/csv');
    expect(exportRes.text).toContain('Prashikshan Analytics');
    expect(exportRes.text).toContain('Total Applications');

    // 7. Security: Unauthorized Role Access Prevention
    const unauthorizedRes = await request(app)
      .get('/api/v1/analytics/admin-reports')
      .set('Authorization', authHeader(studentUser));

    expect(unauthorizedRes.status).toBe(403);
  });
});
