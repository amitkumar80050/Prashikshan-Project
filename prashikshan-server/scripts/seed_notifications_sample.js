const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/User');
const Notification = require('../src/models/Notification');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prashikshan_client_test');
  const student = await User.findOne({ email: 'student1@prashikshan.dev' });
  if (!student) {
    console.log('Student not found');
    process.exit(1);
  }

  const sampleNotifications = [
    {
      recipient: student._id,
      title: 'Interview Scheduled: Nimbus Technologies',
      body: 'Your technical round with Arjun Mehta is scheduled for tomorrow at 2:00 PM IST via Google Meet.',
      type: 'interview_scheduled',
      priority: 'urgent',
      isRead: false,
      link: '/calendar',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'sent', push: 'skipped' },
      metadata: { companyName: 'Nimbus Technologies', role: 'Full Stack Engineer Intern' },
      createdAt: new Date(Date.now() - 1000 * 60 * 15), // 15 mins ago
    },
    {
      recipient: student._id,
      title: 'Application Shortlisted 🎉',
      body: 'Congratulations! Your application for Frontend Engineering Intern has advanced to the interview phase.',
      type: 'application_update',
      priority: 'high',
      isRead: false,
      link: '/internships/mine',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'sent', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    },
    {
      recipient: student._id,
      title: 'Mentorship Session Confirmed',
      body: 'Priya Nair accepted your booking request: "System Design & Portfolio Review" on Friday at 5:00 PM.',
      type: 'mentorship',
      priority: 'high',
      isRead: false,
      link: '/mentors',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'skipped', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5), // 5 hours ago
    },
    {
      recipient: student._id,
      title: 'New Message from Priya Nair',
      body: '"Hi Ananya, please review the mock system architecture doc before our session tomorrow."',
      type: 'message',
      priority: 'medium',
      isRead: false,
      link: '/chat',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'skipped', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
    },
    {
      recipient: student._id,
      title: 'Certificate Issued: Advanced React & Node.js',
      body: 'Your verifiable completion certificate is now ready to download and share on LinkedIn.',
      type: 'certificate_issued',
      priority: 'medium',
      isRead: true,
      readAt: new Date(Date.now() - 1000 * 60 * 60 * 10),
      link: '/certificates',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'sent', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    },
    {
      recipient: student._id,
      title: 'Course Assignment Due Soon',
      body: 'Assignment 4: Microservices with Docker & Redis is due in 24 hours. Submit before deadline.',
      type: 'course',
      priority: 'medium',
      isRead: true,
      readAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
      link: '/learning',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'skipped', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36), // 1.5 days ago
    },
    {
      recipient: student._id,
      title: 'System Maintenance Notice',
      body: 'Scheduled platform optimization will take place on Sunday at 02:00 AM UTC for approx 30 minutes.',
      type: 'system',
      priority: 'low',
      isRead: true,
      readAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
      link: '/notifications',
      channel: 'in_app',
      deliveryStatus: { in_app: 'sent', email: 'skipped', push: 'skipped' },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72), // 3 days ago
    },
  ];

  await Notification.deleteMany({ recipient: student._id });
  const created = await Notification.insertMany(sampleNotifications);
  console.log(`Successfully seeded ${created.length} notifications for student1!`);
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
