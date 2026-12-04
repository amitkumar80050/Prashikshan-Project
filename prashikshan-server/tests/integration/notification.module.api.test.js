const request = require('supertest');
const app = require('../../src/app');
const Notification = require('../../src/models/Notification');
const NotificationPreference = require('../../src/models/NotificationPreference');
const notificationService = require('../../src/modules/notifications/notification.service');
const { createUser } = require('../factories');
const { authHeader } = require('../helpers/auth');

describe('Notification Module API (Module 29)', () => {
  it('manages in-app, email, preferences, read states, unread counts, and strict recipient scoping', async () => {
    const { user: alice } = await createUser({ role: 'student', firstName: 'Alice', lastName: 'NotificationUser' });
    const { user: bob } = await createUser({ role: 'student', firstName: 'Bob', lastName: 'OtherUser' });

    // 1. Create notifications across multiple types
    const notif1 = await notificationService.create({
      recipient: alice._id,
      type: 'application_update',
      title: 'Application Accepted',
      body: 'Your internship application at Google has been approved!',
      link: '/student/applications/123',
      priority: 'high',
    });

    const notif2 = await notificationService.create({
      recipient: alice._id,
      type: 'interview_scheduled',
      title: 'Interview Scheduled',
      body: 'Mock Technical Interview scheduled for tomorrow at 10:00 AM.',
      link: '/meetings',
      priority: 'urgent',
    });

    const notif3 = await notificationService.create({
      recipient: alice._id,
      type: 'certificate_issued',
      title: 'Certificate Issued',
      body: 'Fullstack Development Certificate is now available.',
      link: '/certificates',
      priority: 'medium',
    });

    expect(notif1._id).toBeDefined();
    expect(notif1.deliveryStatus.in_app).toBe('sent');

    // 2. Query unread count
    const unreadRes = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', authHeader(alice));
    expect(unreadRes.status).toBe(200);
    expect(unreadRes.body.data.unreadCount).toBe(3);

    // 3. List notifications with filters & pagination
    const listRes = await request(app)
      .get('/api/v1/notifications?limit=10')
      .set('Authorization', authHeader(alice));
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(3);
    expect(listRes.body.meta.unreadCount).toBe(3);

    // Filter by type
    const filterRes = await request(app)
      .get('/api/v1/notifications?type=certificate_issued')
      .set('Authorization', authHeader(alice));
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.data.length).toBe(1);
    expect(filterRes.body.data[0].type).toBe('certificate_issued');

    // 4. Mark single notification as read
    const markReadRes = await request(app)
      .patch(`/api/v1/notifications/${notif1._id}/read`)
      .set('Authorization', authHeader(alice));
    expect(markReadRes.status).toBe(200);
    expect(markReadRes.body.data.isRead).toBe(true);
    expect(markReadRes.body.data.readAt).toBeDefined();

    // Verify unread count decremented
    const unreadAfterOne = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', authHeader(alice));
    expect(unreadAfterOne.body.data.unreadCount).toBe(2);

    // 5. Acceptance Criteria: Recipient Scoping & Security
    // Bob CANNOT mark Alice's notification as read or access it
    const unauthorizedMark = await request(app)
      .patch(`/api/v1/notifications/${notif2._id}/read`)
      .set('Authorization', authHeader(bob));
    expect(unauthorizedMark.status).toBe(404);

    const unauthorizedDelete = await request(app)
      .delete(`/api/v1/notifications/${notif2._id}`)
      .set('Authorization', authHeader(bob));
    expect(unauthorizedDelete.status).toBe(404);

    // Bob has 0 notifications
    const bobList = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', authHeader(bob));
    expect(bobList.status).toBe(200);
    expect(bobList.body.data.length).toBe(0);

    // 6. Preferences: Get and update channel preferences
    const getPrefsRes = await request(app)
      .get('/api/v1/notifications/preferences')
      .set('Authorization', authHeader(alice));
    expect(getPrefsRes.status).toBe(200);
    expect(getPrefsRes.body.data.channels.in_app).toBe(true);
    expect(getPrefsRes.body.data.categories.messages).toBeDefined();

    // Update preferences: disable email for applications
    const updatePrefsRes = await request(app)
      .patch('/api/v1/notifications/preferences')
      .set('Authorization', authHeader(alice))
      .send({
        categories: {
          ...getPrefsRes.body.data.categories,
          applications: { in_app: true, email: false, push: false },
        },
      });
    expect(updatePrefsRes.status).toBe(200);
    expect(updatePrefsRes.body.data.categories.applications.email).toBe(false);

    // 7. Mark all read
    const markAllRes = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', authHeader(alice));
    expect(markAllRes.status).toBe(200);

    const unreadFinal = await request(app)
      .get('/api/v1/notifications/unread-count')
      .set('Authorization', authHeader(alice));
    expect(unreadFinal.body.data.unreadCount).toBe(0);

    // 8. Delete notification
    const deleteRes = await request(app)
      .delete(`/api/v1/notifications/${notif3._id}`)
      .set('Authorization', authHeader(alice));
    expect(deleteRes.status).toBe(200);

    const remaining = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', authHeader(alice));
    expect(remaining.body.data.length).toBe(2);
  });
});
