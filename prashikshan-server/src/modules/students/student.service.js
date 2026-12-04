const Student = require('../../models/Student');
const InternshipApplication = require('../../models/InternshipApplication');
const Application = require('../../models/Application');
const CourseProgress = require('../../models/CourseProgress');
const TrainingCertificate = require('../../models/TrainingCertificate');
const MentorshipSession = require('../../models/MentorshipSession');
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

exports.addExperience = async (userId, entry) => {
  const student = await getOrCreateForUser(userId);
  student.experience.push(entry);
  await student.save();
  return student;
};

exports.updateExperience = async (userId, experienceId, updates) => {
  const student = await getOrCreateForUser(userId);
  const entry = student.experience.id(experienceId);
  if (!entry) throw ApiError.notFound('Experience entry not found');
  ['title', 'company', 'employmentType', 'location', 'startDate', 'endDate', 'isCurrent', 'description']
    .forEach((field) => { if (updates[field] !== undefined) entry[field] = updates[field]; });
  await student.save();
  return student;
};

exports.removeExperience = async (userId, experienceId) => {
  const student = await getOrCreateForUser(userId);
  student.experience = student.experience.filter((entry) => String(entry._id) !== experienceId);
  await student.save();
  return student;
};

exports.updateCareerGoal = async (userId, careerGoal) => {
  const student = await getOrCreateForUser(userId);
  student.careerGoal = careerGoal;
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

exports.updateSkill = async (userId, skillId, updates) => {
  const student = await getOrCreateForUser(userId);
  const entry = student.skills.id(skillId);
  if (!entry) throw ApiError.notFound('Skill entry not found');
  if (updates.name !== undefined) {
    const trimmed = String(updates.name).trim();
    const duplicate = student.skills.find(
      (s) => String(s._id) !== String(skillId) && s.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) throw ApiError.conflict('This skill already exists in your profile');
    entry.name = trimmed;
  }
  if (updates.level !== undefined) entry.level = updates.level;
  if (updates.yearsOfExperience !== undefined) entry.yearsOfExperience = updates.yearsOfExperience;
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

exports.addCertification = async (userId, certification) => {
  const student = await getOrCreateForUser(userId);
  student.certifications.push(certification);
  await student.save();
  return student;
};

exports.updateCertification = async (userId, certificationId, updates) => {
  const student = await getOrCreateForUser(userId);
  const entry = student.certifications.id(certificationId);
  if (!entry) throw ApiError.notFound('Certification not found');
  ['name', 'issuer', 'issueDate', 'expirationDate', 'credentialId', 'credentialUrl']
    .forEach((field) => { if (updates[field] !== undefined) entry[field] = updates[field]; });
  await student.save();
  return student;
};

exports.removeCertification = async (userId, certificationId) => {
  const student = await getOrCreateForUser(userId);
  student.certifications = student.certifications.filter((entry) => String(entry._id) !== certificationId);
  await student.save();
  return student;
};

exports.uploadResume = async (userId, file) => {
  if (!file) throw ApiError.badRequest('No resume file provided');
  if (file.size > 5 * 1024 * 1024) {
    throw ApiError.badRequest('Resume file must be 5 MB or smaller');
  }
  const isPdfMagic =
    file.buffer && file.buffer.length >= 4 && file.buffer.slice(0, 4).toString('utf8') === '%PDF';
  if (file.mimetype !== 'application/pdf' || !isPdfMagic) {
    throw ApiError.badRequest('Only valid PDF files are accepted for resumes');
  }
  const student = await getOrCreateForUser(userId);
  const nextVersion = (student.resume?.version || 0) + 1;
  let resumeData;

  try {
    const result = await uploadBuffer(file.buffer, {
      folder: 'prashikshan/resumes',
      resource_type: 'raw',
      public_id: `resume_${userId}_v${nextVersion}`,
    });
    resumeData = { url: result.secure_url, publicId: result.public_id };
  } catch (error) {
    // Cloudinary is optional for local development. Keep resumes in MongoDB
    // when the provider is not configured; the authenticated route serves them.
    if (error.statusCode !== 503) throw error;
    resumeData = { data: file.buffer };
  }

  student.resume = {
    ...resumeData,
    version: nextVersion,
    uploadedAt: new Date(),
    originalName: file.originalname,
    mimeType: file.mimetype,
  };
  await student.save();
  return student;
};

exports.getResume = async (userId) => {
  const student = await Student.findOne({ user: userId }).select('+resume.data');
  if (!student?.resume?.uploadedAt) throw ApiError.notFound('No resume uploaded');
  if (student.resume.data) {
    return {
      data: student.resume.data,
      mimeType: student.resume.mimeType || 'application/octet-stream',
      originalName: student.resume.originalName || 'resume',
    };
  }
  if (student.resume.url) return { url: student.resume.url };
  throw ApiError.notFound('Resume file is unavailable');
};

exports.deleteResume = async (userId) => {
  const student = await getOrCreateForUser(userId);
  student.resume = {
    url: undefined,
    publicId: undefined,
    version: student.resume?.version || 0,
    uploadedAt: undefined,
    originalName: undefined,
    mimeType: undefined,
    data: undefined,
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

exports.updateProject = async (userId, projectId, updates) => {
  const student = await getOrCreateForUser(userId);
  const project = student.portfolio?.projects?.id(projectId);
  if (!project) throw ApiError.notFound('Project not found');
  Object.assign(project, updates);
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
  const [internshipApplications, jobApplications, courseProgress, certificatesEarned, upcomingMentorSessions] = await Promise.all([
    InternshipApplication.countDocuments({ student: student._id }),
    Application.countDocuments({ studentId: student._id }),
    CourseProgress.find({ studentId: student._id })
      .populate('courseId', 'title category')
      .sort({ lastAccessedAt: -1 })
      .limit(5),
    TrainingCertificate.countDocuments({ studentId: student._id }),
    MentorshipSession.find({ mentee: userId, status: 'scheduled', scheduledAt: { $gte: new Date() } })
      .populate('mentor', 'firstName lastName')
      .sort({ scheduledAt: 1 })
      .limit(5),
  ]);

  const coursesInProgress = await CourseProgress.countDocuments({ studentId: student._id, completedAt: { $exists: false } });
  const completedCourses = await CourseProgress.countDocuments({ studentId: student._id, completedAt: { $exists: true } });

  return {
    profileCompletion: student.getProfileCompletion(),
    skillsCount: student.skills.length,
    achievementsCount: student.achievements.length,
    educationCount: student.education.length,
    experienceCount: student.experience.length,
    certificationsCount: student.certifications.length + certificatesEarned,
    projectsCount: student.portfolio?.projects?.length || 0,
    hasResume: !!student.resume?.url,
    githubStats: student.portfolio?.githubStats || null,
    careerGoal: student.careerGoal || null,
    applicationsCount: internshipApplications + jobApplications,
    internshipApplications,
    jobApplications,
    coursesInProgress,
    completedCourses,
    certificatesEarned: student.certifications.length + certificatesEarned,
    courseProgress: courseProgress.map((progress) => ({
      course: progress.courseId,
      percentComplete: progress.percentComplete,
      completedAt: progress.completedAt,
      lastAccessedAt: progress.lastAccessedAt,
    })),
    upcomingMentorSessions,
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

exports.updateStudentByAdmin = async (id, data) => {
  const allowed = [
    'placementStatus',
    'companyPlaced',
    'packageLpa',
    'verificationStatus',
    'department',
    'enrollmentNumber',
    'cgpa',
    'year',
    'semester',
  ];
  const updateData = {};
  for (const key of allowed) {
    if (data[key] !== undefined) {
      updateData[key] = data[key];
    }
  }
  const student = await Student.findByIdAndUpdate(id, updateData, { new: true })
    .populate('user', 'firstName lastName email profile.avatar');
  if (!student) throw ApiError.notFound('Student not found');
  return student;
};

exports.getSavedInternships = async (userId) => {
  const student = await Student.findOne({ user: userId }).populate({
    path: 'savedInternships',
    populate: { path: 'company', select: 'name logo location' },
  });
  return student?.savedInternships || [];
};

exports.saveInternship = async (userId, internshipId) => {
  const student = await getOrCreateForUser(userId);
  if (!student.savedInternships.some((id) => String(id) === String(internshipId))) {
    student.savedInternships.push(internshipId);
    await student.save();
  }
  return student.savedInternships;
};

exports.unsaveInternship = async (userId, internshipId) => {
  const student = await getOrCreateForUser(userId);
  student.savedInternships = student.savedInternships.filter((id) => String(id) !== String(internshipId));
  await student.save();
  return student.savedInternships;
};
