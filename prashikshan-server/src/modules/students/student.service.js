const Student = require('../../models/Student');
const InternshipApplication = require('../../models/InternshipApplication');
const CourseProgress = require('../../models/CourseProgress');
const TrainingCertificate = require('../../models/TrainingCertificate');
const ApiError = require('../../shared/ApiError');
const { uploadBuffer } = require('../../utils/cloudinary');
const logger = require('../../config/logger');

async function getOrCreateForUser(userId) {
  let student = await Student.findOne({ user: userId });
  if (!student) {
    student = await Student.create({ user: userId });
  }
  return student;
}

exports.getMyProfile = async (userId) => {
  const student = await getOrCreateForUser(userId);
  return student;
};

exports.updateMyProfile = async (userId, updates) => {
  const student = await getOrCreateForUser(userId);
  const allowed = ['department', 'course', 'year', 'semester', 'cgpa', 'dateOfBirth', 'gender', 'enrollmentNumber'];

  allowed.forEach((field) => {
    if (updates[field] !== undefined) student[field] = updates[field];
  });

  await student.save();
  return student;
};

exports.addEducation = async (userId, entry) => {
  const student = await getOrCreateForUser(userId);
  student.education.push(entry);
  await student.save();
  return student;
};

exports.updateEducation = async (userId, eduId, updates) => {
  const student = await getOrCreateForUser(userId);
  const entry = student.education.id(eduId);
  if (!entry) throw ApiError.notFound('Education entry not found');
  Object.assign(entry, updates);
  await student.save();
  return student;
};

exports.removeEducation = async (userId, eduId) => {
  const student = await getOrCreateForUser(userId);
  student.education = student.education.filter((e) => String(e._id) !== eduId);
  await student.save();
  return student;
};

exports.addSkill = async (userId, skill) => {
  const student = await getOrCreateForUser(userId);
  const existing = student.skills.find((s) => s.name.toLowerCase() === skill.name.toLowerCase());
  if (existing) {
    Object.assign(existing, skill);
  } else {
    student.skills.push(skill);
  }
  await student.save();
  return student;
};

exports.removeSkill = async (userId, skillId) => {
  const student = await getOrCreateForUser(userId);
  student.skills = student.skills.filter((s) => String(s._id) !== skillId);
  await student.save();
  return student;
};

exports.addAchievement = async (userId, achievement) => {
  const student = await getOrCreateForUser(userId);
  student.achievements.push(achievement);
  await student.save();
  return student;
};

exports.removeAchievement = async (userId, achievementId) => {
  const student = await getOrCreateForUser(userId);
  student.achievements = student.achievements.filter((a) => String(a._id) !== achievementId);
  await student.save();
  return student;
};

exports.uploadResume = async (userId, file) => {
  if (!file) throw ApiError.badRequest('No resume file provided');
  const student = await getOrCreateForUser(userId);

  const result = await uploadBuffer(file.buffer, {
    folder: 'prashikshan/resumes',
    resource_type: 'raw',
    public_id: `resume_${userId}_v${(student.resume?.version || 0) + 1}`,
  });

  student.resume = {
    url: result.secure_url,
    publicId: result.public_id,
    version: (student.resume?.version || 0) + 1,
    uploadedAt: new Date(),
  };
  await student.save();
  return student;
};

exports.updatePortfolioLinks = async (userId, socialLinks) => {
  const student = await getOrCreateForUser(userId);
  student.portfolio = student.portfolio || {};
  student.portfolio.socialLinks = { ...student.portfolio.socialLinks, ...socialLinks };
  await student.save();
  return student;
};

exports.addProject = async (userId, project) => {
  const student = await getOrCreateForUser(userId);
  student.portfolio = student.portfolio || { projects: [] };
  student.portfolio.projects.push(project);
  await student.save();
  return student;
};

exports.removeProject = async (userId, projectId) => {
  const student = await getOrCreateForUser(userId);
  student.portfolio.projects = student.portfolio.projects.filter((p) => String(p._id) !== projectId);
  await student.save();
  return student;
};

/**
 * Fetches public GitHub stats (no auth token required for public data).
 * Gracefully no-ops if the username isn't set or the request fails —
 * never blocks the rest of the profile from working.
 */
exports.syncGithubStats = async (userId) => {
  const student = await getOrCreateForUser(userId);
  const githubUrl = student.portfolio?.socialLinks?.github;
  if (!githubUrl) throw ApiError.badRequest('No GitHub profile URL set. Add one via /portfolio first.');

  const username = githubUrl.replace(/\/$/, '').split('/').pop();

  try {
    const response = await fetch(`https://api.github.com/users/${username}`);
    if (!response.ok) throw new Error(`GitHub API responded ${response.status}`);
    const data = await response.json();

    student.portfolio.githubStats = {
      publicRepos: data.public_repos,
      followers: data.followers,
      syncedAt: new Date(),
    };
    await student.save();
    return student;
  } catch (err) {
    logger.warn(`GitHub sync failed for user ${userId}: ${err.message}`);
    throw ApiError.badRequest('Could not fetch GitHub profile. Check the username and try again.');
  }
};

exports.getDashboard = async (userId) => {
  const student = await getOrCreateForUser(userId);
  const [applicationsCount, coursesInProgress, certificatesEarned] = await Promise.all([
    InternshipApplication.countDocuments({ student: student._id }),
    CourseProgress.countDocuments({ studentId: student._id, completedAt: { $exists: false } }),
    TrainingCertificate.countDocuments({ studentId: student._id }),
  ]);

  return {
    profileCompletion: student.getProfileCompletion(),
    skillsCount: student.skills.length,
    achievementsCount: student.achievements.length,
    educationCount: student.education.length,
    projectsCount: student.portfolio?.projects?.length || 0,
    hasResume: !!student.resume?.url,
    githubStats: student.portfolio?.githubStats || null,
    applicationsCount,
    coursesInProgress,
    certificatesEarned,
    placementStatus: 'not_started',
  };
};

exports.listStudents = async ({ page = 1, limit = 20, search, department, college, sortBy = 'createdAt', sortOrder = 'desc' }) => {
  const query = {};
  if (department) query.department = department;
  if (college) query.college = college;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  let studentQuery = Student.find(query).populate('user', 'firstName lastName email profile.avatar');

  const [students, total] = await Promise.all([
    studentQuery.sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    Student.countDocuments(query),
  ]);

  let filtered = students;
  if (search) {
    const regex = new RegExp(search, 'i');
    filtered = students.filter(
      (s) => regex.test(s.user?.firstName || '') || regex.test(s.user?.lastName || '') || regex.test(s.user?.email || '')
    );
  }

  return {
    students: filtered,
    pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  };
};

exports.getStudentById = async (id) => {
  const student = await Student.findById(id).populate('user', 'firstName lastName email profile.avatar');
  if (!student) throw ApiError.notFound('Student not found');
  return student;
};