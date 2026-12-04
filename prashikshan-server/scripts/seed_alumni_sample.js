require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const College = require('../src/models/College');
const AlumniProfile = require('../src/models/AlumniProfile');
const AlumniReferral = require('../src/models/AlumniReferral');
const AlumniStory = require('../src/models/AlumniStory');

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/prashikshan_client_test';

async function seedAlumni() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for Alumni seeding...');

  // Find or create sample colleges
  let college = await College.findOne();
  if (!college) {
    college = await College.create({
      name: 'National Institute of Technology',
      code: 'NIT-MAIN',
      type: 'government',
    });
  }

  // Alumni sample users
  const alumniUsersData = [
    {
      firstName: 'Aarav',
      lastName: 'Sharma',
      email: 'aarav.sharma.alumni@prashikshan.com',
      role: 'alumni',
      college: college._id,
      profile: {
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        bio: 'Senior Software Engineer at Google. Passionate about distributed systems, Go, and mentoring budding engineers.',
        location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
      },
      alumniDetails: {
        graduationYear: 2021,
        degree: 'B.Tech Computer Science & Engineering',
        department: 'Computer Science',
        currentCompany: 'Google',
        currentDesignation: 'Senior Software Engineer',
        industry: 'Technology & Cloud',
        experienceYears: 5,
        skills: ['Go', 'Kubernetes', 'Distributed Systems', 'System Design', 'Microservices'],
        headline: 'Staffing Cloud Systems at Google | Ex-Directi',
        bio: 'Passionate about distributed storage engines and helping students transition from college to Tier-1 tech firms.',
        mentorshipAvailable: true,
        mentorshipTopics: ['System Design', 'Mock Technical Interviews', 'Career Transitions'],
        referralsAvailable: true,
        visibility: 'public',
        showEmail: true,
        featured: true,
      },
    },
    {
      firstName: 'Pooja',
      lastName: 'Iyer',
      email: 'pooja.iyer.alumni@prashikshan.com',
      role: 'alumni',
      college: college._id,
      profile: {
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        bio: 'Product Manager at Microsoft Azure. Focus on enterprise AI copilot experiences and cloud developer tooling.',
        location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
      },
      alumniDetails: {
        graduationYear: 2020,
        degree: 'B.Tech Information Technology',
        department: 'Information Technology',
        currentCompany: 'Microsoft',
        currentDesignation: 'Principal Product Manager',
        industry: 'Cloud & AI',
        experienceYears: 6,
        skills: ['Product Strategy', 'AI Products', 'Roadmapping', 'User Research', 'Cloud Computing'],
        headline: 'Principal PM @ Microsoft Azure | AI Copilot Leader',
        bio: 'Guiding aspiring product managers on case studies, PRDs, and cross-functional leadership.',
        mentorshipAvailable: true,
        mentorshipTopics: ['PM Interview Prep', 'Product Thinking', 'Resume Critique'],
        referralsAvailable: true,
        visibility: 'public',
        showEmail: true,
        featured: true,
      },
    },
    {
      firstName: 'Devendra',
      lastName: 'Nath',
      email: 'devendra.nath.alumni@prashikshan.com',
      role: 'alumni',
      college: college._id,
      profile: {
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        bio: 'Senior Machine Learning Engineer at Amazon AWS. Working on LLM training pipelines and inference optimization.',
        location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
      },
      alumniDetails: {
        graduationYear: 2022,
        degree: 'B.Tech Electronics & Communication',
        department: 'Electronics',
        currentCompany: 'Amazon',
        currentDesignation: 'Senior ML Engineer',
        industry: 'Artificial Intelligence',
        experienceYears: 4,
        skills: ['PyTorch', 'Large Language Models', 'MLOps', 'Transformers', 'CUDA'],
        headline: 'AWS AI Specialist | Open Source ML Contributor',
        bio: 'Let us discuss fine-tuning LLMs, scaling distributed inference, and practical AI research careers.',
        mentorshipAvailable: true,
        mentorshipTopics: ['ML Careers', 'Deep Learning Projects', 'Interview Preparation'],
        referralsAvailable: true,
        visibility: 'public',
        showEmail: false,
        featured: true,
      },
    },
    {
      firstName: 'Ananya',
      lastName: 'Deshmukh',
      email: 'ananya.deshmukh.alumni@prashikshan.com',
      role: 'alumni',
      college: college._id,
      profile: {
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
        bio: 'Full Stack Tech Lead at Stripe. Deep passion for payments infrastructure and developer APIs.',
        location: { city: 'Remote', state: 'Maharashtra', country: 'India' },
      },
      alumniDetails: {
        graduationYear: 2019,
        degree: 'B.Tech Computer Science',
        department: 'Computer Science',
        currentCompany: 'Stripe',
        currentDesignation: 'Staff Software Engineer',
        industry: 'FinTech',
        experienceYears: 7,
        skills: ['React', 'TypeScript', 'Ruby', 'API Design', 'Financial Engineering'],
        headline: 'Staff Engineer @ Stripe | FinTech Infrastructure',
        bio: 'Ex-Flipkart, currently architecting resilient high-volume transactional pipelines at Stripe.',
        mentorshipAvailable: true,
        mentorshipTopics: ['Frontend Architecture', 'Full Stack Best Practices', 'Scaling APIs'],
        referralsAvailable: true,
        visibility: 'public',
        showEmail: true,
        featured: false,
      },
    },
  ];

  for (const item of alumniUsersData) {
    let user = await User.findOne({ email: item.email });
    if (!user) {
      user = await User.create({
        firstName: item.firstName,
        lastName: item.lastName,
        email: item.email,
        role: item.role,
        college: item.college,
        isEmailVerified: true,
        isActive: true,
        profile: item.profile,
      });
    }

    let profile = await AlumniProfile.findOne({ user: user._id });
    if (!profile) {
      profile = await AlumniProfile.create({
        user: user._id,
        college: item.college,
        ...item.alumniDetails,
      });
      console.log(`Created profile for ${item.firstName} at ${item.alumniDetails.currentCompany}`);
    }

    // Seed a sample referral posting for Google and Stripe
    if (item.alumniDetails.currentCompany === 'Google') {
      const existingRef = await AlumniReferral.findOne({ alumni: user._id });
      if (!existingRef) {
        await AlumniReferral.create({
          alumni: user._id,
          alumniProfile: profile._id,
          companyName: 'Google India',
          jobTitle: 'Software Engineer - Cloud Infrastructure',
          jobId: 'GOOG-CLOUD-8821',
          jobUrl: 'https://careers.google.com/jobs/results/123456',
          location: 'Bengaluru / Hyderabad (Hybrid)',
          employmentType: 'full_time',
          experienceRequired: '0-2 Years / Freshers',
          description:
            'Looking to refer motivated final-year students and fresh graduates who have solid data structures foundations and practical experience with backend languages (Go, Java, C++, Python).',
          skillsRequired: ['Data Structures & Algorithms', 'Go', 'Distributed Systems'],
          referralLimit: 12,
        });
        console.log('Created Google referral posting');
      }

      // Seed a sample success story
      const existingStory = await AlumniStory.findOne({ alumni: user._id });
      if (!existingStory) {
        await AlumniStory.create({
          alumni: user._id,
          alumniProfile: profile._id,
          title: 'From Campus Placement to Google Staff: 5 Pillars That Changed My Career',
          summary:
            'A retrospective on how practical projects, algorithmic mastery, and relentless curiosity opened global opportunities.',
          content: `When I was in my 3rd year of college, getting into Google seemed nearly impossible. Coming from a non-IIT campus, the odds felt stacked against us.

Here are the 5 actionable principles that completely changed my trajectory:

1. **Build Real Systems Over Toy Demos**: Don't just build another todo app. Build a distributed key-value store, implement a mini-Raft protocol, or write an HTTP server from scratch. Real depth shows immediately during technical interviews.
2. **LeetCode With Intent**: Blindly solving 600 problems leads to burnout. Focus on patterns: two pointers, sliding window, topological sort, monotonic stack, and DP on trees.
3. **Contribute to Open Source**: My first open source PR in a Kubernetes sub-project gave me more conversation points in interviews than anything on my resume.
4. **Behavioral Interviews Make or Break**: Top tech companies test heavily on ambiguity, leadership without authority, and taking ownership of mistakes.
5. **Give Back**: Mentoring juniors forced me to articulate complex technical ideas clearly, which directly made me a better senior engineer.

Good luck to everyone preparing for placements! My DMs and referral requests are open on Prashikshan.`,
          tags: ['Career Growth', 'Interview Tips', 'System Design'],
          coverImage:
            'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80',
          likesCount: 24,
        });
        console.log('Created Google success story');
      }
    }

    if (item.alumniDetails.currentCompany === 'Stripe') {
      const existingRef = await AlumniReferral.findOne({ alumni: user._id });
      if (!existingRef) {
        await AlumniReferral.create({
          alumni: user._id,
          alumniProfile: profile._id,
          companyName: 'Stripe',
          jobTitle: 'Frontend & Full Stack Engineer',
          jobId: 'STRIPE-FE-2026',
          jobUrl: 'https://stripe.com/jobs/engineering/frontend',
          location: 'Remote / Bengaluru Hub',
          employmentType: 'full_time',
          experienceRequired: '1-3 Years',
          description:
            'Hiring engineers who care deeply about craft, high-availability payment components, and beautiful user interfaces in React & TypeScript.',
          skillsRequired: ['React', 'TypeScript', 'Web Performance', 'REST / GraphQL'],
          referralLimit: 10,
        });
        console.log('Created Stripe referral posting');
      }
    }
  }

  console.log('Alumni seed completed successfully!');
  await mongoose.disconnect();
}

seedAlumni().catch((err) => {
  console.error('Alumni seed failed:', err);
  process.exit(1);
});
