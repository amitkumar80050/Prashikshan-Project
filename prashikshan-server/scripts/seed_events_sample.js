const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/User');
const Event = require('../src/models/Event');
const EventRegistration = require('../src/models/EventRegistration');
const EventFeedback = require('../src/models/EventFeedback');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prashikshan_client_test');

  const trainer = await User.findOne({ email: 'trainer@prashikshan.dev' }) || await User.findOne({ role: 'trainer' });
  const mentor = await User.findOne({ email: 'mentor@prashikshan.dev' }) || await User.findOne({ role: 'mentor' });
  const student = await User.findOne({ email: 'student1@prashikshan.dev' }) || await User.findOne({ role: 'student' });

  if (!trainer || !mentor) {
    console.log('Organizers not found');
    process.exit(1);
  }

  const now = Date.now();
  const sampleEvents = [
    {
      title: 'Building Scalable Real-Time Apps with WebSockets & Redis',
      description: 'Join us for an intensive deep-dive webinar into building production-ready real-time systems. We will cover socket clustering, Redis Pub/Sub, heartbeat resilience, connection scaling, and real-time state synchronization.',
      type: 'webinar',
      category: 'technical',
      mode: 'online',
      organizer: trainer._id,
      startDate: new Date(now + 1000 * 60 * 60 * 4), // in 4 hours
      endDate: new Date(now + 1000 * 60 * 60 * 6),
      durationMinutes: 120,
      capacity: 150,
      registeredCount: 42,
      attendedCount: 0,
      certificateEligible: true,
      bannerUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
      tags: ['WebSockets', 'Redis', 'Node.js', 'System Architecture'],
      prerequisites: ['Basic JavaScript', 'Familiarity with HTTP & APIs'],
      speakers: [
        {
          name: 'Vikram Rao',
          title: 'Principal Software Architect',
          company: 'Nimbus Technologies',
          bio: '12+ years experience building distributed platforms and high-throughput real-time APIs.',
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        },
      ],
      status: 'published',
    },
    {
      title: 'Prashikshan National Innovation Hackathon 2026',
      description: 'A 36-hour cross-college hackathon focusing on AI for Education, Green Tech, and Next-Gen Fintech. Form teams of 2 to 4 members, build working prototypes, and pitch to leading industry judges for cash prizes and direct internship offers.',
      type: 'hackathon',
      category: 'ai_ml',
      mode: 'hybrid',
      location: 'Main Campus Tech Auditorium & Virtual Discord',
      organizer: trainer._id,
      startDate: new Date(now + 1000 * 60 * 60 * 24 * 3), // in 3 days
      endDate: new Date(now + 1000 * 60 * 60 * 24 * 5),
      durationMinutes: 2160,
      capacity: 300,
      registeredCount: 184,
      attendedCount: 0,
      certificateEligible: true,
      bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      tags: ['Hackathon', 'AI/ML', 'FullStack', 'Fintech', 'Prizes'],
      prerequisites: ['Laptop with dev environment', 'Passion to build'],
      speakers: [
        {
          name: 'Priya Nair',
          title: 'Senior Engineering Manager',
          company: 'Google Cloud Partner',
          bio: 'Mentor & tech judge for national-level collegiate developer hackathons.',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        },
      ],
      status: 'published',
    },
    {
      title: 'UI/UX Design Systems Workshop: From Figma to Production Tokens',
      description: 'Hands-on interactive workshop where participants create atomic design systems in Figma and translate them into responsive CSS custom properties, accessible UI components, and themeable component libraries.',
      type: 'workshop',
      category: 'design',
      mode: 'online',
      organizer: mentor._id,
      startDate: new Date(now + 1000 * 60 * 60 * 24 * 7), // in 7 days
      endDate: new Date(now + 1000 * 60 * 60 * 24 * 7 + 1000 * 60 * 180),
      durationMinutes: 180,
      capacity: 60,
      registeredCount: 52,
      attendedCount: 0,
      certificateEligible: true,
      bannerUrl: 'https://images.unsplash.com/photo-1581291518655-9523c932deb8?auto=format&fit=crop&w=1200&q=80',
      tags: ['UI/UX', 'Figma', 'Design Systems', 'CSS Tokens', 'Accessibility'],
      prerequisites: ['Free Figma Account', 'Basic CSS knowledge'],
      speakers: [
        {
          name: 'Priya Nair',
          title: 'Lead Product Designer',
          company: 'Studio Craft',
          bio: 'Specializes in scalable design systems and human-centered design for enterprise software.',
        },
      ],
      status: 'published',
    },
    {
      title: 'Campus to Corporate: Cracking Technical Interviews in 2026',
      description: 'Exclusive placement preparation session with hiring managers. Insights into resume screening, live coding interviews, behavioural STAR method responses, and negotiation strategies.',
      type: 'webinar',
      category: 'placement',
      mode: 'online',
      organizer: mentor._id,
      startDate: new Date(now + 1000 * 60 * 60 * 24 * 10), // in 10 days
      endDate: new Date(now + 1000 * 60 * 60 * 24 * 10 + 1000 * 60 * 90),
      durationMinutes: 90,
      capacity: 250,
      registeredCount: 198,
      attendedCount: 0,
      certificateEligible: false,
      bannerUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      tags: ['Interviews', 'Placement', 'Career Guidance', 'Resume Building'],
      speakers: [
        {
          name: 'Arjun Mehta',
          title: 'Head of Talent Acquisition',
          company: 'Nimbus Technologies',
          bio: 'Conducted over 1,000+ technical interviews across tech startups and unicorns.',
        },
      ],
      status: 'published',
    },
    {
      title: 'Docker & Kubernetes Deep Dive: Cloud Native Deployment',
      description: 'Completed hands-on masterclass covering containerization, multi-stage builds, ingress routing, statefulsets, Helm charts, and automated CI/CD deployment pipelines on AWS/GCP.',
      type: 'workshop',
      category: 'cloud',
      mode: 'online',
      organizer: trainer._id,
      startDate: new Date(now - 1000 * 60 * 60 * 48), // 2 days ago
      endDate: new Date(now - 1000 * 60 * 60 * 44),
      durationMinutes: 240,
      capacity: 80,
      registeredCount: 78,
      attendedCount: 72,
      averageRating: 4.9,
      feedbackCount: 38,
      certificateEligible: true,
      bannerUrl: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80',
      tags: ['Docker', 'Kubernetes', 'Cloud', 'DevOps', 'CI/CD'],
      status: 'completed',
    },
  ];

  await Event.deleteMany({});
  await EventRegistration.deleteMany({});
  await EventFeedback.deleteMany({});

  const createdEvents = await Event.insertMany(sampleEvents);
  console.log(`Created ${createdEvents.length} events!`);

  // Register student1 for the first 2 events
  if (student) {
    const reg1 = await EventRegistration.create({
      event: createdEvents[0]._id,
      user: student._id,
      status: 'registered',
      registeredAt: new Date(now - 1000 * 60 * 60 * 12),
    });

    const reg2 = await EventRegistration.create({
      event: createdEvents[4]._id, // completed event
      user: student._id,
      status: 'attended',
      registeredAt: new Date(now - 1000 * 60 * 60 * 72),
      attendedAt: new Date(now - 1000 * 60 * 60 * 46),
    });

    // Add feedback for completed event
    await EventFeedback.create({
      event: createdEvents[4]._id,
      user: student._id,
      rating: 5,
      comment: 'Super thorough masterclass! Hands-on labs helped me deploy my first Kubernetes cluster with zero confusion.',
      recommended: true,
    });

    console.log(`Registered student1 for events and seeded feedback!`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
