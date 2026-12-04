const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Job = require('../src/models/Job');
const Company = require('../src/models/Company');
const User = require('../src/models/User');

async function seedJob() {
  await connectDB();
  const targetId = '6a8d46075a288468fdab7d99';

  let job = await Job.findById(targetId);
  if (!job) {
    const company = await Company.findOne({});
    const hr = await User.findOne({ role: 'company_hr' });

    job = await Job.create({
      _id: new mongoose.Types.ObjectId(targetId),
      company: company?._id || new mongoose.Types.ObjectId('6ad41e2e016a76aff63712d7'),
      postedBy: hr?._id || new mongoose.Types.ObjectId('6ad41e31016a76aff63712e2'),
      title: 'Senior Cloud & Full Stack Engineer',
      description: 'Lead architecture and develop high-throughput cloud services with React, Node.js, and MongoDB. Work directly with cross-functional product and engineering teams.',
      jobType: 'full-time',
      workMode: 'hybrid',
      department: 'Cloud Platform Engineering',
      location: 'Bengaluru / Hybrid',
      skillsRequired: ['React', 'Node.js', 'MongoDB', 'AWS', 'Docker', 'RESTful APIs'],
      experienceRequired: { min: 2, max: 5 },
      salaryRange: { min: 1200000, max: 1800000, currency: 'INR' },
      openings: 3,
      eligibility: { minCGPA: 7.0, allowedBranches: ['Computer Science', 'Information Technology', 'Electronics'], passingYear: [2024, 2025, 2026] },
      applicationDeadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      status: 'open',
      applicants: [],
      isDeleted: false,
    });
    console.log('Successfully created missing job:', job._id, job.title);
  } else {
    console.log('Job already exists:', job._id, job.title);
  }

  process.exit(0);
}

seedJob().catch((err) => {
  console.error(err);
  process.exit(1);
});
