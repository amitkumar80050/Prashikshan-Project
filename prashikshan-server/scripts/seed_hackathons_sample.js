const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../src/models/User');
const Hackathon = require('../src/models/Hackathon');
const ProblemStatement = require('../src/models/ProblemStatement');
const HackathonTeam = require('../src/models/HackathonTeam');
const HackathonSubmission = require('../src/models/HackathonSubmission');
const JudgeEvaluation = require('../src/models/JudgeEvaluation');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/prashikshan_client_test');

  const trainer = (await User.findOne({ email: 'trainer@prashikshan.dev' })) || (await User.findOne({ role: 'trainer' }));
  const mentor = (await User.findOne({ email: 'mentor@prashikshan.dev' })) || (await User.findOne({ role: 'mentor' }));
  const student1 = (await User.findOne({ email: 'student1@prashikshan.dev' })) || (await User.findOne({ role: 'student' }));
  const student2 = (await User.findOne({ email: 'student2@prashikshan.dev' }));
  const student3 = (await User.findOne({ email: 'student3@prashikshan.dev' }));

  if (!trainer || !mentor) {
    console.log('Organizers/mentors not found');
    process.exit(1);
  }

  const now = Date.now();

  // 1. National AI Innovation Hackathon (Active / Hacking Live)
  const h1 = await Hackathon.create({
    title: 'Prashikshan National AI Innovation Hackathon 2026',
    tagline: 'Build next-generation Agentic AI, Green Cloud, and FinTech Solutions',
    description: `Welcome to India's premier collegiate hackathon bringing together the brightest minds to solve urgent real-world problems. Over 36 intense hours, design, prototype, and build production-grade applications using modern web stacks, generative AI, and distributed systems.

Top teams receive direct fast-track interviews with sponsor tech companies, cash prizes, cloud credits, and verifiable credentials.`,
    theme: 'Agentic AI & Next-Gen Cloud',
    bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    organizer: trainer._id,
    mode: 'online',
    registrationDeadline: new Date(now + 1000 * 60 * 60 * 24 * 2), // in 2 days
    startDate: new Date(now - 1000 * 60 * 60 * 12), // started 12h ago
    submissionDeadline: new Date(now + 1000 * 60 * 60 * 24), // ends in 24 hours
    judgingDeadline: new Date(now + 1000 * 60 * 60 * 36),
    minTeamSize: 2,
    maxTeamSize: 4,
    prizePool: {
      total: '₹3,50,000',
      breakdown: [
        { position: '1st Place (Grand Champion)', prize: '₹1,75,000', perks: 'Direct Internship Offer + Cloud Credits' },
        { position: '2nd Place (1st Runner-Up)', prize: '₹1,00,000', perks: 'Fast-Track Interview + 1-yr JetBrains' },
        { position: '3rd Place (2nd Runner-Up)', prize: '₹50,000', perks: 'Free Certification Vouchers' },
        { position: 'Best Open Source Project', prize: '₹25,000', perks: 'GitHub Sponsorship' },
      ],
    },
    judgingCriteria: [
      { name: 'Innovation & Novelty', description: 'Originality and creativity of the solution approach', weight: 25, maxScore: 10 },
      { name: 'Technical Architecture & Code Quality', description: 'Sound system design, scalable stack, test coverage', weight: 30, maxScore: 10 },
      { name: 'UI / UX & Accessibility', description: 'Intuitive, polished and responsive user experience', weight: 25, maxScore: 10 },
      { name: 'Business Viability & Impact', description: 'Potential for real-world deployment and utility', weight: 20, maxScore: 10 },
    ],
    judges: [mentor._id],
    status: 'hacking_live',
    rules: [
      'Teams must consist of 2 to 4 registered students.',
      'All code must be committed to a public or shared GitHub repository during the hackathon window.',
      'Pre-built templates or completed projects are strictly prohibited.',
      'Submissions must include a live demo link and an optional 3-minute video pitch.',
    ],
    tags: ['AI/ML', 'FullStack', 'WebAssembly', 'Cloud', 'Prizes'],
  });

  // Problem Statements for H1
  const p1 = await ProblemStatement.create({
    hackathon: h1._id,
    track: 'AI in Healthcare & Rural Diagnostics',
    title: 'Offline-First Intelligent Clinic Triage Agent',
    description: 'Design an offline-capable agentic healthcare application that assists local community health workers in primary diagnosis, symptom triage, and emergency alert escalation without reliable internet connectivity.',
    difficulty: 'advanced',
    expectedDeliverables: ['Web/Mobile prototype', 'Local LLM/WASM inference demonstration', 'Open GitHub repository'],
  });

  const p2 = await ProblemStatement.create({
    hackathon: h1._id,
    track: 'Fintech & Sustainable Commerce',
    title: 'Micro-Loan Risk Assessment for Informal Sector MSMEs',
    description: 'Build an automated alternative credit-scoring platform analyzing non-traditional cashflow patterns (utility bills, UPI logs, inventory invoices) with transparent and explainable ML scoring.',
    difficulty: 'intermediate',
    expectedDeliverables: ['Interactive Dashboard', 'Credit Scoring Pipeline', 'API documentation'],
  });

  const p3 = await ProblemStatement.create({
    hackathon: h1._id,
    track: 'EduTech & Accessibility',
    title: 'Multilingual Real-Time Classroom Translator & Summarizer',
    description: 'Develop an accessible browser tool that captures speech in 10+ regional Indian languages and produces synchronous subtitles, summarized study flashcards, and concept mind-maps.',
    difficulty: 'intermediate',
    expectedDeliverables: ['Live Browser Demo', 'Audio streaming websocket pipeline', 'Exportable markdown flashcards'],
  });

  // Team 1 with student1 and student2
  if (student1) {
    const team1 = await HackathonTeam.create({
      hackathon: h1._id,
      name: 'Neural Titans',
      leader: student1._id,
      problemStatement: p1._id,
      members: [
        { user: student1._id, role: 'Team Leader & Full-Stack Architect' },
        ...(student2 ? [{ user: student2._id, role: 'ML Engineer' }] : []),
      ],
      status: 'submitted',
    });

    const sub1 = await HackathonSubmission.create({
      hackathon: h1._id,
      team: team1._id,
      problemStatement: p1._id,
      projectTitle: 'HealthNode: Offline Edge Triage Assistant',
      tagline: 'Browser-based WebAssembly triage copilot for community health workers',
      description: 'HealthNode runs quantized small language models locally in the browser using WebAssembly and WebGPU. It processes patient symptoms, cross-references rural clinical guidelines, and generates structured medical summaries with zero cloud dependency during network outages.',
      techStack: ['React', 'WebAssembly', 'WebGPU', 'IndexedDB', 'TailwindCSS'],
      repositoryUrl: 'https://github.com/neural-titans/health-node',
      liveDemoUrl: 'https://healthnode.demo.app',
      videoDemoUrl: 'https://youtube.com/watch?v=sample-pitch',
      submittedBy: student1._id,
      status: 'evaluated',
      averageScore: 9.4,
      totalScore: 9.4,
      evaluationsCount: 1,
      rank: 1,
      prizeWon: '1st Place (Grand Champion)',
    });

    // Judge evaluation by mentor
    await JudgeEvaluation.create({
      hackathon: h1._id,
      submission: sub1._id,
      team: team1._id,
      judge: mentor._id,
      scores: [
        { criterionName: 'Innovation & Novelty', score: 9.5, weight: 25 },
        { criterionName: 'Technical Architecture & Code Quality', score: 9.6, weight: 30 },
        { criterionName: 'UI / UX & Design', score: 9.0, weight: 25 },
        { criterionName: 'Business Viability & Impact', score: 9.5, weight: 20 },
      ],
      totalScore: 9.4,
      feedback: 'Incredible technical execution. Running localized inference on the browser edge solves a major pain point in rural clinics.',
      strengths: 'Offline WASM execution and polished UI.',
      areasOfImprovement: 'Add multi-language voice prompt support.',
      isFinalized: true,
    });
  }

  // Team 2 (Competitor)
  if (student3) {
    const team2 = await HackathonTeam.create({
      hackathon: h1._id,
      name: 'CreditSphere Labs',
      leader: student3._id,
      problemStatement: p2._id,
      members: [{ user: student3._id, role: 'Fintech Lead' }],
      status: 'submitted',
    });

    const sub2 = await HackathonSubmission.create({
      hackathon: h1._id,
      team: team2._id,
      problemStatement: p2._id,
      projectTitle: 'CreditSphere: Transparent MSME Underwriting',
      tagline: 'Alternative data credit pipeline with SHAP explainability',
      description: 'CreditSphere ingests GST receipts, invoice logs, and utility records to calculate predictive default probabilities with fully transparent SHAP waterfall feature attribution.',
      techStack: ['Python', 'FastAPI', 'React', 'PostgreSQL', 'Scikit-learn'],
      repositoryUrl: 'https://github.com/creditsphere/underwriting-engine',
      liveDemoUrl: 'https://creditsphere.demo.app',
      submittedBy: student3._id,
      status: 'evaluated',
      averageScore: 8.8,
      totalScore: 8.8,
      evaluationsCount: 1,
      rank: 2,
      prizeWon: '2nd Place (1st Runner-Up)',
    });

    await JudgeEvaluation.create({
      hackathon: h1._id,
      submission: sub2._id,
      team: team2._id,
      judge: mentor._id,
      scores: [
        { criterionName: 'Innovation & Novelty', score: 8.5, weight: 25 },
        { criterionName: 'Technical Architecture & Code Quality', score: 9.0, weight: 30 },
        { criterionName: 'UI / UX & Design', score: 8.5, weight: 25 },
        { criterionName: 'Business Viability & Impact', score: 9.2, weight: 20 },
      ],
      totalScore: 8.8,
      feedback: 'Solid financial data pipeline with impressive SHAP explainability graphs.',
      isFinalized: true,
    });
  }

  h1.totalTeams = 2;
  h1.totalSubmissions = 2;
  h1.isResultsPublished = true; // publish so leaderboard renders rich standings
  await h1.save();

  // 2. Upcoming Web3 & Decentralized Cloud Hackathon (Registration Open)
  await Hackathon.create({
    title: 'FutureWeb Hackathon: Decentralized Systems & Zero-Knowledge Proofs',
    tagline: 'Explore verifiable computation, decentralized identity, and privacy-first web apps',
    description: 'A 48-hour virtual builder sprint focused on zk-SNARKs, decentralized storage, account abstraction, and privacy-preserving identity verification.',
    theme: 'Web3 & Privacy Tech',
    bannerUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
    organizer: trainer._id,
    mode: 'online',
    registrationDeadline: new Date(now + 1000 * 60 * 60 * 24 * 14), // in 14 days
    startDate: new Date(now + 1000 * 60 * 60 * 24 * 16),
    submissionDeadline: new Date(now + 1000 * 60 * 60 * 24 * 18),
    minTeamSize: 1,
    maxTeamSize: 4,
    prizePool: {
      total: '₹5,00,000',
      breakdown: [
        { position: 'Grand Winner', prize: '₹2,50,000' },
        { position: 'Runner Up', prize: '₹1,50,000' },
        { position: 'Best ZK Application', prize: '₹1,00,000' },
      ],
    },
    status: 'registration_open',
    tags: ['Web3', 'ZK-Proofs', 'Ethereum', 'SmartContracts'],
  });

  console.log('Seeded sample hackathons, problem statements, teams, submissions, and judge reviews!');
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
