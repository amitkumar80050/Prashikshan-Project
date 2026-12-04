const crypto = require('crypto');
const PDFDocument = require('pdfkit');
const Resume = require('../../models/Resume');
const ResumeVersion = require('../../models/ResumeVersion');
const Student = require('../../models/Student');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');

function stripHtmlTags(val) {
  if (typeof val !== 'string') return val;
  return val.replace(/<[^>]*>?/gm, '').trim();
}

function sanitizeSections(sections = {}) {
  const clean = JSON.parse(JSON.stringify(sections));
  if (clean.personalInfo) {
    Object.keys(clean.personalInfo).forEach((k) => {
      clean.personalInfo[k] = stripHtmlTags(clean.personalInfo[k]);
    });
  }
  return clean;
}

async function getStudentForUser(userId) {
  let student = await Student.findOne({ user: userId });
  if (!student) {
    student = await Student.create({ user: userId });
  }
  return student;
}

async function buildSectionsFromProfile(userId, student) {
  const user = await User.findById(userId).select('firstName lastName email phone location').lean();
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Student Name';

  return {
    personalInfo: {
      fullName,
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      headline: student?.careerGoal?.targetRole || 'Computer Science & Engineering Student',
      website: student?.portfolio?.socialLinks?.website || '',
      linkedin: student?.portfolio?.socialLinks?.linkedin || '',
      github: student?.portfolio?.socialLinks?.github || '',
      summary: student?.careerGoal?.details || '',
    },
    education: (student?.education || []).map((ed) => ({
      institution: ed.institution || '',
      degree: `${ed.level || ''}${ed.fieldOfStudy ? ` in ${ed.fieldOfStudy}` : ''}`.trim(),
      years: [ed.startYear, ed.endYear].filter(Boolean).join(' – '),
      score: ed.percentageOrCgpa ? `${ed.percentageOrCgpa}` : '',
      coursework: '',
      visible: true,
    })),
    skills: {
      languages: [],
      frameworks: [],
      tools: [],
      softSkills: [],
      items: (student?.skills || []).map((s) => s.name),
    },
    experience: (student?.experience || []).map((ex) => ({
      role: ex.title || '',
      company: ex.company || '',
      dates: `${ex.startDate ? new Date(ex.startDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : ''} – ${
        ex.isCurrent ? 'Present' : ex.endDate ? new Date(ex.endDate).toLocaleDateString(undefined, { month: 'short', year: 'numeric' }) : ''
      }`.trim(),
      location: ex.location || '',
      bullets: ex.description ? ex.description.split('\n').map((b) => b.replace(/^[•\-*]\s*/, '').trim()).filter(Boolean) : [],
      visible: true,
    })),
    projects: (student?.portfolio?.projects || []).map((p) => ({
      title: p.title || '',
      tech: (p.techStack || []).join(', '),
      description: p.description || '',
      bullets: p.description ? [p.description] : [],
      link: p.repoUrl || p.link || '',
      liveUrl: p.liveUrl || '',
      visible: true,
    })),
    certifications: (student?.certifications || []).map((c) => ({
      name: c.name || '',
      issuer: c.issuer || '',
      date: c.issueDate ? new Date(c.issueDate).getFullYear().toString() : '',
      credentialId: c.credentialId || '',
      url: c.credentialUrl || '',
      visible: true,
    })),
    achievements: (student?.achievements || []).map((a) => ({
      title: a.title || '',
      date: a.date ? new Date(a.date).getFullYear().toString() : '',
      description: a.description || '',
      visible: true,
    })),
    languages: [{ name: 'English', proficiency: 'Fluent' }],
    references: { availableOnRequest: true, items: [] },
  };
}

exports.listResumes = async (userId) => {
  const student = await getStudentForUser(userId);
  let resumes = await Resume.find({ studentId: student._id }).sort({ isDefault: -1, updatedAt: -1 }).lean();

  if (resumes.length === 0) {
    const sections = await buildSectionsFromProfile(userId, student);
    const created = await Resume.create({
      studentId: student._id,
      userId,
      title: student.careerGoal?.targetRole ? `${student.careerGoal.targetRole} Resume` : 'Primary Resume',
      targetRole: student.careerGoal?.targetRole || '',
      templateId: 'modern',
      isDefault: true,
      sections,
    });
    resumes = [created.toObject()];
  }

  const versionCounts = await ResumeVersion.aggregate([
    { $match: { studentId: student._id } },
    { $group: { _id: '$resumeId', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(versionCounts.map((v) => [String(v._id), v.count]));

  return resumes.map((r) => ({
    ...r,
    versionCount: countMap.get(String(r._id)) || 0,
  }));
};

exports.createResume = async (userId, { title, targetRole, templateId, importFromProfile = true, duplicateFromId, sections }) => {
  const student = await getStudentForUser(userId);

  let initialSections = sections ? sanitizeSections(sections) : null;
  if (!initialSections && duplicateFromId) {
    const source = await Resume.findOne({ _id: duplicateFromId, studentId: student._id }).lean();
    if (!source) throw ApiError.notFound('Source resume not found');
    initialSections = source.sections;
  }
  if (!initialSections && importFromProfile) {
    initialSections = await buildSectionsFromProfile(userId, student);
  }
  if (!initialSections) {
    initialSections = await buildSectionsFromProfile(userId, student);
  }

  const existingCount = await Resume.countDocuments({ studentId: student._id });
  const resume = await Resume.create({
    studentId: student._id,
    userId,
    title: stripHtmlTags(title) || 'Untitled Resume',
    targetRole: stripHtmlTags(targetRole) || '',
    templateId: templateId || 'modern',
    isDefault: existingCount === 0,
    sections: initialSections,
  });

  return resume;
};

exports.getResumeById = async (userId, resumeId) => {
  const student = await getStudentForUser(userId);
  const resume = await Resume.findById(resumeId);
  if (!resume) throw ApiError.notFound('Resume not found');
  if (String(resume.studentId) !== String(student._id)) {
    throw ApiError.forbidden('You do not have permission to access this resume');
  }
  return resume;
};

exports.updateResume = async (userId, resumeId, updates) => {
  const student = await getStudentForUser(userId);
  const resume = await Resume.findById(resumeId);
  if (!resume) throw ApiError.notFound('Resume not found');
  if (String(resume.studentId) !== String(student._id)) {
    throw ApiError.forbidden('You do not have permission to edit this resume');
  }

  if (updates.title !== undefined) resume.title = stripHtmlTags(updates.title) || resume.title;
  if (updates.targetRole !== undefined) resume.targetRole = stripHtmlTags(updates.targetRole);
  if (updates.templateId !== undefined) resume.templateId = updates.templateId;
  if (updates.sections !== undefined) resume.sections = sanitizeSections(updates.sections);
  if (updates.isDefault === true) {
    await Resume.updateMany({ studentId: student._id, _id: { $ne: resume._id } }, { isDefault: false });
    resume.isDefault = true;
  }

  await resume.save();
  return resume;
};

exports.deleteResume = async (userId, resumeId) => {
  const student = await getStudentForUser(userId);
  const resume = await Resume.findById(resumeId);
  if (!resume) throw ApiError.notFound('Resume not found');
  if (String(resume.studentId) !== String(student._id)) {
    throw ApiError.forbidden('You do not have permission to delete this resume');
  }

  await ResumeVersion.deleteMany({ resumeId: resume._id });
  await resume.deleteOne();
  return { deleted: true };
};

exports.listVersions = async (userId, resumeId) => {
  await exports.getResumeById(userId, resumeId);
  return ResumeVersion.find({ resumeId }).sort({ versionNumber: -1 }).lean();
};

exports.createVersion = async (userId, resumeId, label) => {
  const resume = await exports.getResumeById(userId, resumeId);
  const latest = await ResumeVersion.findOne({ resumeId }).sort({ versionNumber: -1 }).lean();
  const versionNumber = (latest?.versionNumber || 0) + 1;

  return ResumeVersion.create({
    resumeId: resume._id,
    studentId: resume.studentId,
    versionNumber,
    label: stripHtmlTags(label) || `Snapshot v${versionNumber}`,
    templateId: resume.templateId,
    snapshotData: resume.sections,
  });
};

exports.restoreVersion = async (userId, resumeId, versionId) => {
  const resume = await exports.getResumeById(userId, resumeId);
  const version = await ResumeVersion.findOne({ _id: versionId, resumeId: resume._id });
  if (!version) throw ApiError.notFound('Version snapshot not found');

  resume.sections = version.snapshotData;
  if (version.templateId) resume.templateId = version.templateId;
  await resume.save();
  return resume;
};

exports.updateShareSettings = async (userId, resumeId, { visibility, regenerateToken, revoke, expiresAt }) => {
  const resume = await exports.getResumeById(userId, resumeId);

  if (revoke) {
    resume.visibility = 'private';
    resume.shareToken = undefined;
    resume.shareExpiresAt = null;
  } else {
    if (visibility) resume.visibility = visibility;
    if (resume.visibility === 'public' && (!resume.shareToken || regenerateToken)) {
      resume.shareToken = crypto.randomBytes(16).toString('hex');
    }
    if (expiresAt !== undefined) {
      resume.shareExpiresAt = expiresAt ? new Date(expiresAt) : null;
    }
  }

  await resume.save();
  return resume;
};

exports.getPublicResume = async (shareToken) => {
  if (!shareToken) throw ApiError.notFound('Resume share link is invalid');
  const resume = await Resume.findOne({ shareToken }).lean();
  if (!resume || resume.visibility !== 'public') {
    throw ApiError.notFound('This resume is private or the share link has been revoked');
  }
  if (resume.shareExpiresAt && new Date(resume.shareExpiresAt) < new Date()) {
    throw ApiError.forbidden('This resume share link has expired');
  }
  return {
    _id: resume._id,
    title: resume.title,
    targetRole: resume.targetRole,
    templateId: resume.templateId,
    sections: resume.sections,
    updatedAt: resume.updatedAt,
  };
};

exports.exportPdfBuffer = async (userId, resumeId) => {
  const resume = await exports.getResumeById(userId, resumeId);
  const s = resume.sections || {};
  const p = s.personalInfo || {};

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 46, size: 'A4' });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve({ buffer: Buffer.concat(chunks), resume }));
    doc.on('error', reject);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').fillColor('#111827').text(p.fullName || 'Student Resume');
    if (p.headline) {
      doc.fontSize(11).font('Helvetica').fillColor('#4f46e5').text(p.headline);
    }
    const contacts = [p.email, p.phone, p.location].filter(Boolean).join('  |  ');
    if (contacts) {
      doc.moveDown(0.3).fontSize(9).fillColor('#4b5563').text(contacts);
    }
    const links = [p.linkedin, p.github, p.website].filter(Boolean).join('  |  ');
    if (links) {
      doc.fontSize(9).fillColor('#2563eb').text(links);
    }

    const sectionTitle = (title) => {
      doc.moveDown(0.7);
      doc.fontSize(11).font('Helvetica-Bold').fillColor('#111827').text(title.toUpperCase());
      doc.moveTo(46, doc.y + 2).lineTo(549, doc.y + 2).strokeColor('#cbd5e1').lineWidth(0.75).stroke();
      doc.moveDown(0.35);
    };

    if (p.summary) {
      sectionTitle('Professional Summary');
      doc.fontSize(9.5).font('Helvetica').fillColor('#1f2937').text(p.summary, { align: 'left' });
    }

    const visibleEdu = (s.education || []).filter((e) => e.visible !== false);
    if (visibleEdu.length > 0) {
      sectionTitle('Education');
      visibleEdu.forEach((ed) => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#111827').text(ed.institution || 'Institution');
        doc.fontSize(9).font('Helvetica').fillColor('#374151').text(
          [ed.degree, ed.years, ed.score].filter(Boolean).join('  ·  ')
        );
        doc.moveDown(0.25);
      });
    }

    const allSkills = [
      ...(s.skills?.languages || []),
      ...(s.skills?.frameworks || []),
      ...(s.skills?.tools || []),
      ...(s.skills?.softSkills || []),
      ...(s.skills?.items || []),
    ].filter(Boolean);
    if (allSkills.length > 0) {
      sectionTitle('Skills');
      doc.fontSize(9.5).font('Helvetica').fillColor('#1f2937').text(allSkills.join(', '));
    }

    const visibleExp = (s.experience || []).filter((e) => e.visible !== false);
    if (visibleExp.length > 0) {
      sectionTitle('Experience');
      visibleExp.forEach((ex) => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#111827').text(`${ex.role || ''} — ${ex.company || ''}`);
        if (ex.dates || ex.location) {
          doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#6b7280').text([ex.dates, ex.location].filter(Boolean).join(' · '));
        }
        (ex.bullets || []).forEach((b) => {
          doc.fontSize(9).font('Helvetica').fillColor('#1f2937').text(`• ${b}`, { indent: 10 });
        });
        doc.moveDown(0.25);
      });
    }

    const visibleProj = (s.projects || []).filter((pr) => pr.visible !== false);
    if (visibleProj.length > 0) {
      sectionTitle('Projects');
      visibleProj.forEach((pr) => {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('#111827').text(pr.title || 'Project');
        if (pr.tech) doc.fontSize(8.5).font('Helvetica-Oblique').fillColor('#4f46e5').text(pr.tech);
        if (pr.description) doc.fontSize(9).font('Helvetica').fillColor('#1f2937').text(pr.description);
        if (pr.link) doc.fontSize(8.5).fillColor('#2563eb').text(pr.link, { link: pr.link, underline: true });
        doc.moveDown(0.25);
      });
    }

    const visibleCerts = (s.certifications || []).filter((c) => c.visible !== false);
    if (visibleCerts.length > 0) {
      sectionTitle('Certifications');
      visibleCerts.forEach((c) => {
        doc.fontSize(9).font('Helvetica').fillColor('#1f2937').text(`• ${[c.name, c.issuer, c.date].filter(Boolean).join(' — ')}`);
      });
    }

    const visibleAch = (s.achievements || []).filter((a) => a.visible !== false);
    if (visibleAch.length > 0) {
      sectionTitle('Achievements');
      visibleAch.forEach((a) => {
        doc.fontSize(9).font('Helvetica').fillColor('#1f2937').text(`• ${a.title}${a.description ? `: ${a.description}` : ''}`);
      });
    }

    doc.end();
  });
};
