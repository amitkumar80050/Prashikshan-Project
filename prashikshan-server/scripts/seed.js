require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const logger = require("../src/config/logger");
const User = require("../src/models/User");
const College = require("../src/models/College");
const Company = require("../src/models/Company");
const Internship = require("../src/models/Internship");
const Student = require("../src/models/Student");
const Job = require("../src/models/Job");
const Application = require("../src/models/Application");
const Course = require("../src/models/Course");
const Batch = require("../src/models/Batch");
const CourseProgress = require("../src/models/CourseProgress");
const Assignment = require("../src/models/Assignment");
const TrainingCertificate = require("../src/models/TrainingCertificate");
const MentorAssignment = require("../src/models/MentorAssignment");
const MentorshipSession = require("../src/models/MentorshipSession");
const InternshipApplication = require("../src/models/InternshipApplication");

const PASSWORD = "Passw0rd!";

async function dropStaleIndexes() {
  const collections = [
    User, College, Company, Internship, Student, Job, Application, Course, Batch,
    CourseProgress, Assignment, TrainingCertificate, MentorAssignment,
    MentorshipSession, InternshipApplication,
  ];

  for (const model of collections) {
    try {
      if (model.collection) {
        await model.collection.dropIndexes().catch(() => {});
      }
    } catch (error) {
      logger.warn(`Ignoring index cleanup failure for ${model.modelName}: ${error.message}`);
    }
  }
}

async function seed() {
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }
  logger.info("Seeding database...");

  await dropStaleIndexes();

  await Promise.all([
    User.deleteMany({}),
    College.deleteMany({}),
    Company.deleteMany({}),
    Internship.deleteMany({}),
    Student.deleteMany({}),
    Job.deleteMany({}),
    Application.deleteMany({}),
    Course.deleteMany({}),
    Batch.deleteMany({}),
    CourseProgress.deleteMany({}),
    Assignment.deleteMany({}),
    TrainingCertificate.deleteMany({}),
    MentorAssignment.deleteMany({}),
    MentorshipSession.deleteMany({}),
    InternshipApplication.deleteMany({}),
  ]);

  const college = await College.create({
    name: "Indira Institute of Technology",
    code: "IIT-DEMO",
    university: "State Technical University",
    type: "private",
    address: { city: "Pune", state: "Maharashtra", country: "India" },
    isVerified: true,
  });

  const superAdmin = await User.create({
    email: "admin@prashikshan.dev",
    password: PASSWORD,
    firstName: "Asha",
    lastName: "Verma",
    role: "super_admin",
    isEmailVerified: true,
  });

  const company = await Company.create({
    name: "Nimbus Technologies",
    registrationNumber: "NIMB-2024-001",
    industry: "Software",
    size: "medium",
    isVerified: true,
    createdBy: superAdmin._id,
  });

  const collegeAdmin = await User.create({
    email: "collegeadmin@prashikshan.dev",
    password: PASSWORD,
    firstName: "Ramesh",
    lastName: "Iyer",
    role: "college_admin",
    college: college._id,
    isEmailVerified: true,
  });
  await College.updateOne({ _id: college._id }, { $set: { admin: collegeAdmin._id } });

  const mentor = await User.create({
    email: "mentor@prashikshan.dev",
    password: PASSWORD,
    firstName: "Priya",
    lastName: "Nair",
    role: "mentor",
    college: college._id,
    isEmailVerified: true,
    mentorApproval: { status: "approved" },
  });

  const trainer = await User.create({
    email: "trainer@prashikshan.dev",
    password: PASSWORD,
    firstName: "Vikram",
    lastName: "Rao",
    role: "trainer",
    college: college._id,
    isEmailVerified: true,
  });

  const placementOfficer = await User.create({
    email: "placement@prashikshan.dev",
    password: PASSWORD,
    firstName: "Sneha",
    lastName: "Kulkarni",
    role: "placement_officer",
    college: college._id,
    isEmailVerified: true,
  });

  const companyHr = await User.create({
    email: "hr@prashikshan.dev",
    password: PASSWORD,
    firstName: "Arjun",
    lastName: "Mehta",
    role: "company_hr",
    company: company._id,
    isEmailVerified: true,
  });
  await Company.updateOne({ _id: company._id }, { $set: { createdBy: companyHr._id } });

  const recruiter = await User.create({
    email: "recruiter@prashikshan.dev",
    password: PASSWORD,
    firstName: "Kavya",
    lastName: "Reddy",
    role: "recruiter",
    company: company._id,
    isEmailVerified: true,
  });

  const alumni = await User.create({
    email: "alumni@prashikshan.dev",
    password: PASSWORD,
    firstName: "Rohan",
    lastName: "Desai",
    role: "alumni",
    college: college._id,
    isEmailVerified: true,
  });

  const studentUsers = await User.insertMany(
    [
      { email: "student1@prashikshan.dev", firstName: "Ananya", lastName: "Singh" },
      { email: "student2@prashikshan.dev", firstName: "Karan", lastName: "Patel" },
      { email: "student3@prashikshan.dev", firstName: "Meera", lastName: "Joshi" },
    ].map((s) => ({
      ...s,
      password: PASSWORD,
      role: "student",
      college: college._id,
      isEmailVerified: true,
    })),
    { individualHooks: true } // ensures pre-save password hashing runs per-doc
  );

  const students = await Student.insertMany(
    studentUsers.map((u, i) => ({
      user: u._id,
      college: college._id,
      enrollmentNumber: `IIT2024${String(i + 1).padStart(3, "0")}`,
      department: "Computer Science",
      course: "B.Tech",
      year: 3,
      semester: 5,
      cgpa: 7.5 + i * 0.3,
      skills: [
        { name: "JavaScript", level: "intermediate" },
        { name: "React", level: "beginner" },
      ],
    }))
  );

  const internships = await Internship.insertMany([
    {
      company: company._id,
      postedBy: companyHr._id,
      title: "Frontend Developer Intern",
      description: "Work on our React-based dashboard product alongside senior engineers.",
      duration: { value: 3, unit: "months" },
      stipend: { amount: 15000, isPaid: true },
      location: { mode: "remote" },
      skillsRequired: ["React", "JavaScript", "CSS"],
      eligibility: { minCgpa: 6.5, years: [3, 4] },
      openings: 3,
      applicationDeadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      status: "published",
    },
    {
      company: company._id,
      postedBy: companyHr._id,
      title: "Backend Developer Intern",
      description: "Build and maintain REST APIs using Node.js and MongoDB.",
      duration: { value: 6, unit: "months" },
      stipend: { amount: 20000, isPaid: true },
      location: { mode: "hybrid", city: "Pune" },
      skillsRequired: ["Node.js", "MongoDB", "Express"],
      eligibility: { minCgpa: 7, years: [3, 4] },
      openings: 2,
      applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: "published",
    },
  ]);

  const course = await Course.create({
    title: "Modern Web Development",
    description: "A practical React and Node.js training track led by the platform trainer.",
    trainerId: trainer._id,
    category: "Web Development",
    status: "published",
    modules: [
      {
        title: "Frontend Foundations",
        order: 1,
        videos: [
          { title: "React component patterns", url: "https://example.com/react-patterns", durationSec: 900 },
          { title: "Accessible interfaces", url: "https://example.com/accessible-ui", durationSec: 720 },
        ],
      },
      {
        title: "Backend APIs",
        order: 2,
        videos: [{ title: "Express API design", url: "https://example.com/express-api", durationSec: 960 }],
      },
    ],
  });

  const batch = await Batch.create({
    courseId: course._id,
    name: "Web Development Cohort 2026",
    trainerId: trainer._id,
    studentIds: students.map((student) => student._id),
    startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 76 * 24 * 60 * 60 * 1000),
    status: "ongoing",
  });
  course.batchIds.push(batch._id);
  await course.save();

  const assignment = await Assignment.create({
    courseId: course._id,
    batchId: batch._id,
    title: "Build a responsive placement portfolio",
    description: "Create a small portfolio using the component and accessibility patterns from the course.",
    maxMarks: 100,
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    status: "published",
    createdBy: trainer._id,
  });

  const progress = await CourseProgress.create({
    studentId: students[0]._id,
    courseId: course._id,
    batchId: batch._id,
    percentComplete: 67,
    lastAccessedAt: new Date(),
  });
  progress.assignmentsSubmitted.push(assignment._id);
  await progress.save();

  await TrainingCertificate.create({
    studentId: students[1]._id,
    courseId: course._id,
    batchId: batch._id,
    certificateNumber: "TRAIN-2026-WEB-001",
    issuedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  });

  await MentorAssignment.create({
    mentor: mentor._id,
    mentee: studentUsers[0]._id,
    assignedBy: collegeAdmin._id,
    status: "active",
  });
  await MentorshipSession.create({
    mentor: mentor._id,
    mentee: studentUsers[0]._id,
    scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    agenda: "Review portfolio progress and internship goals",
    status: "scheduled",
  });

  const internshipApplication = await InternshipApplication.create({
    internship: internships[0]._id,
    student: studentUsers[0]._id,
    status: "ongoing",
    coverNote: "I am excited to contribute to the Nimbus frontend team.",
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 85 * 24 * 60 * 60 * 1000),
    collegeMentor: mentor._id,
    companyMentor: "Kavya Reddy",
    timeline: [{ status: "ongoing", changedAt: new Date(), changedBy: companyHr._id }],
  });

  const job = await Job.create({
    company: company._id,
    postedBy: companyHr._id,
    title: "Junior Full Stack Engineer",
    description: "Join Nimbus Technologies and build products used by growing teams.",
    jobType: "full-time",
    department: "Engineering",
    location: "Pune / Hybrid",
    skillsRequired: ["React", "Node.js", "MongoDB"],
    openings: 2,
    applicationDeadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    status: "open",
  });
  await Application.create({
    studentId: studentUsers[0]._id,
    jobId: job._id,
    status: "shortlisted",
    aiRankScore: 86,
    aiRankDetails: { matchedSkills: ["React", "Node.js"], missingSkills: [], computedAt: new Date() },
    statusHistory: [{ status: "shortlisted", changedAt: new Date(), changedBy: recruiter._id }],
  });

  logger.info(`Connected demo data created: ${course.title}, ${job.title}, ${internshipApplication.status} internship, and training certificate.`);

  logger.info("Seed complete. Sample login credentials (all use the same password):");
  logger.info(`  Password for every seeded account: ${PASSWORD}`);
  [
    superAdmin, collegeAdmin, mentor, trainer, placementOfficer,
    companyHr, recruiter, alumni, ...studentUsers,
  ].forEach((u) => logger.info(`  ${u.role.padEnd(18)} ${u.email}`));
}

if (require.main === module) {
  seed()
    .then(async () => {
      await mongoose.connection.close();
      process.exit(0);
    })
    .catch((err) => {
      logger.error(`Seed failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = { seed };
