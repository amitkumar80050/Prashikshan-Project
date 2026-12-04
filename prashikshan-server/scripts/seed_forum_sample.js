require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const ForumQuestion = require('../src/models/ForumQuestion');
const ForumAnswer = require('../src/models/ForumAnswer');
const ForumComment = require('../src/models/ForumComment');
const ForumVote = require('../src/models/ForumVote');
const ForumReport = require('../src/models/ForumReport');
const ForumAuditLog = require('../src/models/ForumAuditLog');

const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/prashikshan_client_test';

async function seedForum() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB for Discussion Forum seeding...');

  // Get users or fallback
  let users = await User.find({ role: { $in: ['student', 'mentor', 'trainer', 'super_admin'] } }).limit(6);
  if (users.length < 2) {
    console.log('Creating initial users for forum seeding...');
    const u1 = await User.create({
      firstName: 'Dev',
      lastName: 'Kapoor',
      email: 'dev.kapoor.student@prashikshan.com',
      password: 'Password123!',
      role: 'student',
      isEmailVerified: true,
      profile: { avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' },
    });
    const u2 = await User.create({
      firstName: 'Priya',
      lastName: 'Nair',
      email: 'priya.nair.mentor@prashikshan.com',
      password: 'Password123!',
      role: 'mentor',
      isEmailVerified: true,
      profile: { avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80' },
    });
    users = [u1, u2];
  }

  const author1 = users[0];
  const author2 = users[1] || users[0];
  const author3 = users[2] || users[0];

  console.log('Clearing existing sample forum data...');
  await ForumQuestion.deleteMany({});
  await ForumAnswer.deleteMany({});
  await ForumComment.deleteMany({});
  await ForumVote.deleteMany({});
  await ForumReport.deleteMany({});
  await ForumAuditLog.deleteMany({});

  // Question 1 (Tech talk / React Architecture - with accepted answer)
  const q1 = await ForumQuestion.create({
    title: 'How to structure large-scale React applications with Redux Toolkit and RTK Query?',
    body: `We are scaling our frontend architecture and debating between feature-based directory grouping vs layer-based grouping (components, hooks, services, state). 
What are the best practices for caching strategies with RTK Query and managing global state without unnecessary re-renders? Any real-world lessons from production apps?`,
    author: author1._id,
    category: 'tech_talk',
    tags: ['react', 'redux-toolkit', 'rtk-query', 'architecture'],
    viewsCount: 142,
    votesCount: 18,
    upvotesCount: 18,
    downvotesCount: 0,
    answersCount: 2,
    isPinned: true,
  });

  const a1 = await ForumAnswer.create({
    question: q1._id,
    author: author2._id,
    content: `Feature-sliced structure is by far the most maintainable for teams beyond 3-4 developers:

1. **Feature-based organization**: Keep \`api\`, \`components\`, \`hooks\`, and \`slice\` within each \`features/<domain>\` folder.
2. **RTK Query caching**: Use distinct tag types (\`providesTags\` and \`invalidatesTags\`) instead of manual dispatching.
3. **Selector memoization**: Always use \`createSelector\` for derived state to avoid re-rendering entire component trees.
4. **Normalized stores**: If dealing with lists and detail lookups, use \`createEntityAdapter\` to guarantee O(1) lookups by ID.

We implemented this on an enterprise dashboard handling 50k DAUs and reduced bundle thrashing by ~40%.`,
    votesCount: 14,
    upvotesCount: 14,
    isAccepted: true,
  });

  const a2 = await ForumAnswer.create({
    question: q1._id,
    author: author3._id,
    content: `Great points by Priya. One additional tip: always configure your \`keepUnusedDataFor\` timer per endpoint if you have data that changes rarely (e.g. user profile or static catalogs) to prevent redundant network fetches.`,
    votesCount: 5,
    upvotesCount: 5,
    isAccepted: false,
  });

  q1.acceptedAnswer = a1._id;
  await q1.save();

  // Comments on Q1 and A1
  await ForumComment.create({
    targetType: 'question',
    targetId: q1._id,
    author: author3._id,
    content: 'Following this! Also curious about code-splitting routes with React.lazy alongside RTK Query.',
  });

  await ForumComment.create({
    targetType: 'answer',
    targetId: a1._id,
    author: author1._id,
    content: 'Thank you Priya! The entity adapter suggestion resolved our duplication issues.',
  });

  // Question 2 (Placements / System Design Interview)
  const q2 = await ForumQuestion.create({
    title: 'How should a fresher prepare for System Design rounds in Tier-1 product companies?',
    body: `Most online resources (like Designing Data-Intensive Applications) seem targeted at senior engineers with 3+ years of experience. As a 2026 graduate applying for SDE-1 roles, how deeply do interviewers expect freshers to dive into Distributed Consensus, Sharding, and Cache invalidation?`,
    author: author2._id,
    category: 'placements',
    tags: ['system-design', 'placements', 'interviews', 'sde-prep'],
    viewsCount: 289,
    votesCount: 24,
    upvotesCount: 25,
    downvotesCount: 1,
    answersCount: 1,
  });

  await ForumAnswer.create({
    question: q2._id,
    author: author1._id,
    content: `For SDE-1, product companies focus on **fundamentals and Low-Level Design (LLD)** first:
- Object-Oriented Design (SOLID principles, Design Patterns like Factory, Strategy, Observer).
- Basic HLD: Client-server architecture, Load Balancers, Relational vs NoSQL DB trade-offs, and Caching (Redis/Memcached).
- Understand why you need horizontal scaling and how pagination/indexing works.
You generally don't need Raft/Paxos consensus implementation details unless asked as an open-ended exploration question!`,
    votesCount: 19,
    upvotesCount: 19,
    isAccepted: true,
  });

  // Question 3 (Internships / Cold Outreach)
  const q3 = await ForumQuestion.create({
    title: 'Effective email templates & LinkedIn outreach for off-campus summer internships?',
    body: `I have built 2 full-stack production projects and solved 350+ LeetCode problems, but getting responses from startup founders and HRs has a low conversion rate. 
What personalized messaging formats actually work without coming across as generic spam?`,
    author: author3._id,
    category: 'internships',
    tags: ['internships', 'resume', 'cold-email', 'career-advice'],
    viewsCount: 95,
    votesCount: 9,
    upvotesCount: 9,
    answersCount: 1,
  });

  await ForumAnswer.create({
    question: q3._id,
    author: author2._id,
    content: `Keep it under 100 words:
1. Mention a specific feature or bug in their product you inspected or love.
2. Link your live project demo (not just github).
3. State your availability window (e.g. June-August) and 2 concrete skills.
4. End with a zero-friction question: "Would it make sense to connect for 5 mins this Thursday?"`,
    votesCount: 7,
    upvotesCount: 7,
    isAccepted: false,
  });

  // Question 4 (Projects / AI Integration)
  await ForumQuestion.create({
    title: 'Comparing local LLM inference (Ollama/vLLM) vs OpenAI API for a student portfolio project',
    body: `I am developing an AI-driven resume screening assistant. Is it worth deploying a quantized Llama 3 model locally with Ollama, or should I stick with OpenAI/Anthropic APIs for simplicity and low latency in production demos?`,
    author: author1._id,
    category: 'projects',
    tags: ['ai', 'llm', 'ollama', 'python', 'portfolio'],
    viewsCount: 63,
    votesCount: 6,
    upvotesCount: 6,
    answersCount: 0,
  });

  // Create an initial sample report and audit log
  const rep = await ForumReport.create({
    reporter: author1._id,
    targetType: 'question',
    targetId: q3._id,
    reason: 'other',
    description: 'Double check if outreach templates follow campus placement policies.',
    status: 'resolved',
    resolvedBy: author2._id,
    resolutionNote: 'Reviewed and confirmed compliant with community guidelines.',
    resolvedAt: new Date(),
  });

  await ForumAuditLog.create({
    actor: author2._id,
    action: 'resolve_report',
    targetType: 'report',
    targetId: rep._id,
    reason: 'Reviewed and confirmed compliant with community guidelines.',
  });

  await ForumAuditLog.create({
    actor: author2._id,
    action: 'pin_question',
    targetType: 'question',
    targetId: q1._id,
    reason: 'Pinned high-quality technical architecture discussion.',
  });

  console.log('Discussion forum sample data successfully seeded!');
  await mongoose.disconnect();
}

seedForum().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
