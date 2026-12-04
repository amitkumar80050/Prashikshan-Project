const request = require('supertest');
const app = require('../../src/app');
const User = require('../../src/models/User');
const College = require('../../src/models/College');
const Company = require('../../src/models/Company');
const AuditLog = require('../../src/models/AuditLog');
const Complaint = require('../../src/models/Complaint');
const Role = require('../../src/models/Role');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Super Admin Module API (Module 37)', () => {
  let superAdminUser;
  let superAdminToken;
  let studentUser;
  let studentToken;

  beforeEach(async () => {
    const admin = await createUser({
      role: 'super_admin',
      firstName: 'Chief',
      lastName: 'Administrator',
      email: `superadmin-${Date.now()}@prashikshan.gov.in`,
    });
    superAdminUser = admin.user;
    superAdminToken = admin.token;

    const student = await createUser({
      role: 'student',
      firstName: 'Ankit',
      lastName: 'Kumar',
      email: `student-${Date.now()}@prashikshan.test`,
    });
    studentUser = student.user;
    studentToken = student.token;
  });

  describe('1. Authentication & RBAC Authorization Checks', () => {
    it('returns 401 Unauthorized when no authentication token is provided', async () => {
      const res = await request(app).get('/api/v1/admin/summary');
      expect(res.status).toBe(401);
    });

    it('returns 403 Forbidden when a non-admin role (student) attempts admin operations', async () => {
      const res = await request(app)
        .get('/api/v1/admin/summary')
        .set('Authorization', authHeader(studentUser));
      expect(res.status).toBe(403);
    });

    it('returns 403 Forbidden when a student attempts user management API', async () => {
      const res = await request(app)
        .get('/api/v1/admin/users')
        .set('Authorization', authHeader(studentUser));
      expect(res.status).toBe(403);
    });
  });

  describe('2. Super Admin Control Plane & Summary', () => {
    it('returns platform overview metrics for authorized super admin', async () => {
      const res = await request(app)
        .get('/api/v1/admin/summary')
        .set('Authorization', authHeader(superAdminUser));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('totalUsers');
      expect(res.body.data).toHaveProperty('usersByRole');
    });
  });

  describe('3. User Governance & Attributable Actions', () => {
    it('lists paginated users with search and role filters', async () => {
      const res = await request(app)
        .get('/api/v1/admin/users?role=student&page=1&limit=10')
        .set('Authorization', authHeader(superAdminUser));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.meta).toHaveProperty('total');
    });

    it('updates user active status and logs an attributable audit event', async () => {
      const res = await request(app)
        .patch(`/api/v1/admin/users/${studentUser._id}/status`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ isActive: false, reason: 'Temporary suspension for audit test' });

      expect(res.status).toBe(200);
      expect(res.body.data.isActive).toBe(false);

      // Verify AuditLog entry is recorded with actor attribution
      const log = await AuditLog.findOne({
        targetType: 'User',
        targetId: studentUser._id,
        action: 'user.deactivate',
      });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
      expect(log.metadata.newState).toBe(false);
    });

    it('changes a user role and generates an attributable audit event', async () => {
      const res = await request(app)
        .patch(`/api/v1/admin/users/${studentUser._id}/role`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ role: 'alumni' });

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe('alumni');

      const log = await AuditLog.findOne({
        targetType: 'User',
        targetId: studentUser._id,
        action: 'user.change_role',
      });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
      expect(log.metadata.newRole).toBe('alumni');
    });

    it('performs bulk status changes with attributable audit record', async () => {
      const userA = await createUser({ role: 'student', email: `bulk-a-${Date.now()}@prashikshan.test` });
      const userB = await createUser({ role: 'student', email: `bulk-b-${Date.now()}@prashikshan.test` });

      const res = await request(app)
        .post('/api/v1/admin/users/bulk')
        .set('Authorization', authHeader(superAdminUser))
        .send({
          userIds: [userA.user._id, userB.user._id],
          action: 'deactivate',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.affectedCount).toBe(2);

      const updatedA = await User.findById(userA.user._id);
      expect(updatedA.isActive).toBe(false);

      const log = await AuditLog.findOne({ action: 'user.bulk_deactivate' });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
    });
  });

  describe('4. Verification Queues (Colleges, Companies, Mentors)', () => {
    it('verifies pending college and records attributable audit log', async () => {
      const college = await College.create({
        name: 'National Institute of Engineering',
        code: `NIE-${Date.now()}`,
        isVerified: false,
      });

      const res = await request(app)
        .patch(`/api/v1/admin/colleges/${college._id}/verify`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ decision: 'approved' });

      expect(res.status).toBe(200);
      expect(res.body.data.isVerified).toBe(true);

      const log = await AuditLog.findOne({
        targetType: 'College',
        targetId: college._id,
        action: 'college.verify',
      });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
    });

    it('verifies pending company and records attributable audit log', async () => {
      const company = await Company.create({
        name: 'Nexus Cloud Systems',
        registrationNumber: `REG-NEXUS-${Date.now()}`,
        isVerified: false,
        createdBy: superAdminUser._id,
      });

      const res = await request(app)
        .patch(`/api/v1/admin/companies/${company._id}/verify`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ decision: 'approved' });

      expect(res.status).toBe(200);
      expect(res.body.data.isVerified).toBe(true);

      const log = await AuditLog.findOne({
        targetType: 'Company',
        targetId: company._id,
        action: 'company.verify',
      });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
    });
  });

  describe('5. RBAC Roles & Permissions Management', () => {
    it('retrieves the complete system roles and permission matrix', async () => {
      const res = await request(app)
        .get('/api/v1/admin/roles')
        .set('Authorization', authHeader(superAdminUser));

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.roles)).toBe(true);
      expect(Array.isArray(res.body.data.permissions)).toBe(true);
    });

    it('updates role permissions and records attributable audit event', async () => {
      const res = await request(app)
        .patch('/api/v1/admin/roles/student')
        .set('Authorization', authHeader(superAdminUser))
        .send({ permissions: ['content.view', 'reports.view'] });

      expect(res.status).toBe(200);
      expect(res.body.data.permissions).toContain('reports.view');

      const log = await AuditLog.findOne({ action: 'role.update_permissions' });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
      expect(log.metadata.role).toBe('student');
    });
  });

  describe('6. Complaints & Grievance Governance', () => {
    it('lists and resolves complaints with resolution notes and attributable audit', async () => {
      const complaint = await Complaint.create({
        complainant: studentUser._id,
        category: 'technical',
        subject: 'Course video player buffering issue',
        description: 'Unable to stream module 4 on mobile devices',
      });

      const listRes = await request(app)
        .get('/api/v1/admin/complaints')
        .set('Authorization', authHeader(superAdminUser));

      expect(listRes.status).toBe(200);
      expect(listRes.body.data.length).toBeGreaterThanOrEqual(1);

      const resolveRes = await request(app)
        .patch(`/api/v1/admin/complaints/${complaint._id}/resolve`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ status: 'resolved', resolutionNote: 'CDN edge cache reconfigured.' });

      expect(resolveRes.status).toBe(200);
      expect(resolveRes.body.data.status).toBe('resolved');

      const log = await AuditLog.findOne({
        targetType: 'Complaint',
        targetId: complaint._id,
        action: 'complaint.resolved',
      });
      expect(log).toBeTruthy();
      expect(String(log.actor)).toBe(String(superAdminUser._id));
      expect(log.metadata.resolutionNote).toBe('CDN edge cache reconfigured.');
    });
  });

  describe('7. Immutable Audit Trail Inspection', () => {
    it('retrieves populated audit events with actor attribution', async () => {
      // Perform a privileged action to produce an attributable audit event
      await request(app)
        .patch(`/api/v1/admin/users/${studentUser._id}/status`)
        .set('Authorization', authHeader(superAdminUser))
        .send({ isActive: false, reason: 'Audit log query verification' });

      const res = await request(app)
        .get('/api/v1/admin/audit-logs?limit=10')
        .set('Authorization', authHeader(superAdminUser));

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty('actor');
      expect(res.body.data[0]).toHaveProperty('action');
      expect(res.body.data[0].action).toBe('user.deactivate');
    });
  });
});
