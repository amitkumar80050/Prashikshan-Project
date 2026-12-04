const PlacementDrive = require('../../models/PlacementDrive');
const DriveApplication = require('../../models/DriveApplication');
const DriveInterview = require('../../models/DriveInterview');
const PlacementOffer = require('../../models/PlacementOffer');
const Student = require('../../models/Student');
const Company = require('../../models/Company');
const Job = require('../../models/Job');
const College = require('../../models/College');
const AuditLog = require('../../models/AuditLog');
const Notification = require('../../models/Notification');
const ApiError = require('../../shared/ApiError');

const VALID_STAGES = ['applied', 'shortlisted', 'aptitude', 'technical', 'hr', 'selected', 'offered', 'rejected'];

async function resolveCollegeScope(actor, requestedCollegeId) {
  if (actor.role === 'super_admin') {
    return requestedCollegeId || actor.college || null;
  }
  if (['placement_officer', 'college_admin'].includes(actor.role)) {
    let collegeId = actor.college;
    if (!collegeId) {
      const owned = await College.findOne({ createdBy: actor.id }).select('_id').lean();
      collegeId = owned?._id;
    }
    if (!collegeId) {
      throw ApiError.forbidden('No college is associated with your account');
    }
    if (requestedCollegeId && String(requestedCollegeId) !== String(collegeId)) {
      throw ApiError.forbidden('You can only access placement drives for your own college');
    }
    return collegeId;
  }
  return null;
}

async function assertDriveAccess(driveId, actor) {
  const drive = await PlacementDrive.findById(driveId);
  if (!drive) throw ApiError.notFound('Placement drive not found');

  if (actor.role === 'super_admin') return drive;

  if (['placement_officer', 'college_admin'].includes(actor.role)) {
    const collegeId = await resolveCollegeScope(actor);
    if (String(drive.collegeId) !== String(collegeId)) {
      throw ApiError.forbidden('You do not have access to this placement drive');
    }
    return drive;
  }

  if (['company_hr', 'recruiter'].includes(actor.role)) {
    const linked = (drive.attachedCompanies || []).some(
      (c) => c.companyId && String(c.companyId) === String(actor.company)
    );
    if (!linked) {
      throw ApiError.forbidden('Your company is not registered for this placement drive');
    }
    return drive;
  }

  if (actor.role === 'student') {
    const student = await Student.findOne({ user: actor.id }).select('college').lean();
    if (!student || String(student.college) !== String(drive.collegeId)) {
      throw ApiError.forbidden('This placement drive belongs to another institution');
    }
    return drive;
  }

  throw ApiError.forbidden('Insufficient permissions to access this drive');
}

function validateDriveDates(payload) {
  const openAt = payload.registrationWindow?.openAt ? new Date(payload.registrationWindow.openAt) : null;
  const closeAt = payload.registrationWindow?.closeAt ? new Date(payload.registrationWindow.closeAt) : null;
  if (openAt && closeAt && openAt > closeAt) {
    throw ApiError.unprocessable('Registration open date must be before registration close date');
  }
}

function evaluateStudentAgainstRules(student, rules = {}, activeOffers = [], overrideEntry = null) {
  const reasons = [];
  const cgpa = Number(student.cgpa || 0);
  const minCgpa = Number(rules.minCgpa ?? 0);
  if (cgpa < minCgpa) {
    reasons.push(`CGPA ${cgpa.toFixed(2)} is below required ${minCgpa.toFixed(2)}`);
  }

  const allowedBranches = (rules.allowedBranches || []).map((b) => String(b).trim().toLowerCase()).filter(Boolean);
  if (allowedBranches.length > 0) {
    const dept = String(student.department || '').trim().toLowerCase();
    if (!dept || !allowedBranches.includes(dept)) {
      reasons.push(`Branch "${student.department || 'Unspecified'}" is not in allowed branches (${rules.allowedBranches.join(', ')})`);
    }
  }

  const backlogs = Number(student.activeBacklogs ?? 0);
  const maxBacklogs = Number(rules.maxBacklogs ?? 0);
  if (backlogs > maxBacklogs) {
    reasons.push(`Active backlogs (${backlogs}) exceeds maximum allowed (${maxBacklogs})`);
  }

  if (rules.graduationBatch && student.graduationYear && Number(student.graduationYear) !== Number(rules.graduationBatch)) {
    reasons.push(`Graduation batch ${student.graduationYear} does not match required ${rules.graduationBatch}`);
  }

  if (rules.placementPolicy === 'single_offer' && activeOffers.length > 0) {
    reasons.push('Student already holds an active placement offer under single-offer policy');
  }

  let eligible = reasons.length === 0;
  let overridden = false;
  let overrideReason = null;

  if (overrideEntry) {
    eligible = Boolean(overrideEntry.eligible);
    overridden = true;
    overrideReason = overrideEntry.reason;
  }

  return {
    studentId: student._id,
    userId: student.user?._id || student.user,
    name: student.user?.name || `${student.user?.firstName || ''} ${student.user?.lastName || ''}`.trim() || 'Student',
    email: student.user?.email || '',
    enrollmentNumber: student.enrollmentNumber || '',
    department: student.department || 'General',
    cgpa,
    activeBacklogs: backlogs,
    graduationYear: student.graduationYear || null,
    skills: student.skills || [],
    eligible,
    reasons,
    overridden,
    overrideReason,
  };
}

exports.listDrives = async (query = {}, actor) => {
  const filter = {};

  if (['placement_officer', 'college_admin'].includes(actor.role)) {
    filter.collegeId = await resolveCollegeScope(actor, query.collegeId);
  } else if (['company_hr', 'recruiter'].includes(actor.role)) {
    if (!actor.company) return [];
    filter['attachedCompanies.companyId'] = actor.company;
  } else if (actor.role === 'student') {
    const student = await Student.findOne({ user: actor.id }).select('college').lean();
    if (!student?.college) return [];
    filter.collegeId = student.college;
  } else if (query.collegeId) {
    filter.collegeId = query.collegeId;
  }

  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }
  if (query.search) {
    filter.title = { $regex: query.search, $options: 'i' };
  }

  const drives = await PlacementDrive.find(filter).sort({ createdAt: -1 }).lean();
  const driveIds = drives.map((d) => d._id);

  const [appCounts, offerCounts] = await Promise.all([
    DriveApplication.aggregate([
      { $match: { driveId: { $in: driveIds } } },
      {
        $group: {
          _id: '$driveId',
          totalApplications: { $sum: 1 },
          shortlisted: {
            $sum: {
              $cond: [{ $in: ['$stage', ['shortlisted', 'aptitude', 'technical', 'hr', 'selected', 'offered']] }, 1, 0],
            },
          },
        },
      },
    ]),
    PlacementOffer.aggregate([
      { $match: { driveId: { $in: driveIds } } },
      { $group: { _id: '$driveId', totalOffers: { $sum: 1 } } },
    ]),
  ]);

  const appMap = new Map(appCounts.map((a) => [String(a._id), a]));
  const offerMap = new Map(offerCounts.map((o) => [String(o._id), o.totalOffers]));

  return drives.map((drive) => {
    const counts = appMap.get(String(drive._id)) || { totalApplications: 0, shortlisted: 0 };
    return {
      ...drive,
      metrics: {
        companyCount: (drive.attachedCompanies || []).length,
        totalApplications: counts.totalApplications,
        shortlisted: counts.shortlisted,
        offers: offerMap.get(String(drive._id)) || 0,
      },
    };
  });
};

exports.createDrive = async (payload, actor) => {
  const collegeId = await resolveCollegeScope(actor, payload.collegeId);
  if (!collegeId) throw ApiError.badRequest('collegeId is required to create a placement drive');
  validateDriveDates(payload);

  const drive = await PlacementDrive.create({
    ...payload,
    collegeId,
    createdBy: actor.id,
  });

  await AuditLog.create({
    actor: actor.id,
    action: 'drive.create',
    targetType: 'PlacementDrive',
    targetId: drive._id,
    metadata: { title: drive.title, collegeId },
  });

  return drive;
};

exports.getDriveById = async (driveId, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const [applicationsCount, interviewsCount, offersCount] = await Promise.all([
    DriveApplication.countDocuments({ driveId: drive._id }),
    DriveInterview.countDocuments({ driveId: drive._id }),
    PlacementOffer.countDocuments({ driveId: drive._id }),
  ]);

  return {
    ...drive.toObject(),
    metrics: {
      companyCount: (drive.attachedCompanies || []).length,
      totalApplications: applicationsCount,
      interviewsCount,
      offersCount,
    },
  };
};

exports.updateDrive = async (driveId, updates, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!['placement_officer', 'college_admin', 'super_admin'].includes(actor.role)) {
    throw ApiError.forbidden('Only placement officers or college admins can update drive settings');
  }
  validateDriveDates({ ...drive.toObject(), ...updates });

  const allowedFields = [
    'title',
    'academicYear',
    'mode',
    'venue',
    'description',
    'driveDate',
    'registrationWindow',
    'eligibilityRules',
    'status',
  ];
  for (const key of allowedFields) {
    if (updates[key] !== undefined) {
      drive[key] = updates[key];
    }
  }
  await drive.save();
  return drive;
};

exports.attachCompany = async (driveId, payload, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!['placement_officer', 'college_admin', 'super_admin'].includes(actor.role)) {
    throw ApiError.forbidden('Only placement officers or college admins can register companies for a drive');
  }

  let companyName = payload.companyName;
  if (payload.companyId && !companyName) {
    const company = await Company.findById(payload.companyId).select('name').lean();
    if (!company) throw ApiError.notFound('Company not found');
    companyName = company.name;
  }
  if (!companyName || !payload.roleTitle) {
    throw ApiError.badRequest('companyName and roleTitle are required');
  }

  let jobId = payload.jobId;
  if (jobId) {
    const job = await Job.findById(jobId).select('_id title').lean();
    if (!job) throw ApiError.notFound('Linked job requisition not found');
  }

  drive.attachedCompanies.push({
    companyId: payload.companyId || undefined,
    companyName,
    jobId: jobId || undefined,
    roleTitle: payload.roleTitle,
    ctcLpa: Number(payload.ctcLpa || 0),
    openings: Number(payload.openings || 1),
    status: payload.status || 'confirmed',
    registeredAt: new Date(),
  });

  await drive.save();
  return drive;
};

exports.evaluateEligibility = async (driveId, rulesOverride = null, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const rules = rulesOverride ? { ...drive.eligibilityRules?.toObject?.() || drive.eligibilityRules, ...rulesOverride } : drive.eligibilityRules;

  const [students, offers] = await Promise.all([
    Student.find({ college: drive.collegeId })
      .populate('user', 'name firstName lastName email')
      .lean(),
    PlacementOffer.find({
      collegeId: drive.collegeId,
      status: { $in: ['released', 'accepted'] },
    })
      .select('studentId ctcLpa status')
      .lean(),
  ]);

  const offersByStudent = new Map();
  for (const offer of offers) {
    const key = String(offer.studentId);
    if (!offersByStudent.has(key)) offersByStudent.set(key, []);
    offersByStudent.get(key).push(offer);
  }

  const overridesMap = new Map(
    (drive.eligibilityOverrides || []).map((o) => [String(o.studentId), o])
  );

  const results = students.map((student) =>
    evaluateStudentAgainstRules(
      student,
      rules,
      offersByStudent.get(String(student._id)) || [],
      overridesMap.get(String(student._id)) || null
    )
  );

  const eligibleCount = results.filter((r) => r.eligible).length;
  return {
    driveId: drive._id,
    rules,
    summary: {
      totalStudents: results.length,
      eligibleCount,
      ineligibleCount: results.length - eligibleCount,
      overriddenCount: results.filter((r) => r.overridden).length,
    },
    students: results,
  };
};

exports.overrideEligibility = async (driveId, { studentId, eligible, reason }, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!['placement_officer', 'college_admin', 'super_admin'].includes(actor.role)) {
    throw ApiError.forbidden('Only placement officers or college admins can override eligibility');
  }
  if (!studentId || typeof eligible !== 'boolean' || !reason?.trim()) {
    throw ApiError.badRequest('studentId, eligible (boolean), and justification reason are required');
  }

  const student = await Student.findOne({ _id: studentId, college: drive.collegeId }).lean();
  if (!student) throw ApiError.notFound('Student not found in this college');

  const existingIdx = (drive.eligibilityOverrides || []).findIndex(
    (o) => String(o.studentId) === String(studentId)
  );
  const entry = {
    studentId,
    overriddenBy: actor.id,
    eligible,
    reason: reason.trim(),
    overriddenAt: new Date(),
  };
  if (existingIdx >= 0) {
    drive.eligibilityOverrides[existingIdx] = entry;
  } else {
    drive.eligibilityOverrides.push(entry);
  }
  await drive.save();

  await AuditLog.create({
    actor: actor.id,
    action: 'drive.eligibility.override',
    targetType: 'PlacementDrive',
    targetId: drive._id,
    metadata: { studentId, eligible, reason: reason.trim() },
  });

  return entry;
};

exports.listApplications = async (driveId, query = {}, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const filter = { driveId: drive._id };
  if (['company_hr', 'recruiter'].includes(actor.role)) {
    filter.companyId = actor.company;
  }
  if (query.stage && query.stage !== 'all') {
    filter.stage = query.stage;
  }

  const applications = await DriveApplication.find(filter)
    .populate({
      path: 'studentId',
      select: 'enrollmentNumber department cgpa activeBacklogs graduationYear skills user',
      populate: { path: 'user', select: 'name firstName lastName email' },
    })
    .populate('companyId', 'name')
    .sort({ appliedAt: -1 })
    .lean();

  if (query.search) {
    const q = query.search.toLowerCase();
    return applications.filter((app) => {
      const s = app.studentId;
      const name = (s?.user?.name || `${s?.user?.firstName || ''} ${s?.user?.lastName || ''}`).toLowerCase();
      const email = (s?.user?.email || '').toLowerCase();
      const enroll = (s?.enrollmentNumber || '').toLowerCase();
      return name.includes(q) || email.includes(q) || enroll.includes(q);
    });
  }

  return applications;
};

exports.enrollApplication = async (driveId, payload, actor) => {
  const drive = await assertDriveAccess(driveId, actor);

  let student = null;
  if (actor.role === 'student') {
    student = await Student.findOne({ user: actor.id }).populate('user', 'name firstName lastName email').lean();
  } else if (payload.studentId) {
    student = await Student.findOne({ _id: payload.studentId, college: drive.collegeId })
      .populate('user', 'name firstName lastName email')
      .lean();
  }
  if (!student) throw ApiError.notFound('Student profile not found');

  const existing = await DriveApplication.findOne({ driveId: drive._id, studentId: student._id });
  if (existing) {
    throw ApiError.conflict('Student is already enrolled in this placement drive');
  }

  const offers = await PlacementOffer.find({
    collegeId: drive.collegeId,
    studentId: student._id,
    status: { $in: ['released', 'accepted'] },
  }).lean();
  const overrideEntry = (drive.eligibilityOverrides || []).find(
    (o) => String(o.studentId) === String(student._id)
  );
  const evaluation = evaluateStudentAgainstRules(student, drive.eligibilityRules, offers, overrideEntry);

  if (!evaluation.eligible) {
    throw new ApiError(422, `Student is ineligible for this drive: ${evaluation.reasons.join('; ')}`, {
      reasons: evaluation.reasons,
    });
  }

  const firstCompany = drive.attachedCompanies?.[0];
  const application = await DriveApplication.create({
    driveId: drive._id,
    collegeId: drive.collegeId,
    studentId: student._id,
    userId: student.user?._id || student.user,
    companyId: payload.companyId || firstCompany?.companyId,
    jobId: payload.jobId || firstCompany?.jobId,
    roleTitle: payload.roleTitle || firstCompany?.roleTitle || drive.title,
    resumeSnapshotUrl: payload.resumeSnapshotUrl || '',
    studentConfirmed: true,
    stage: 'applied',
    stageHistory: [{ stage: 'applied', changedBy: actor.id, note: 'Enrolled in drive' }],
  });

  return application;
};

exports.updateApplicationsStage = async (driveId, { applicationIds = [], stage, note = '' }, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!VALID_STAGES.includes(stage)) {
    throw ApiError.unprocessable(`Invalid stage "${stage}". Allowed: ${VALID_STAGES.join(', ')}`);
  }
  if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
    throw ApiError.badRequest('applicationIds array is required');
  }

  const apps = await DriveApplication.find({ _id: { $in: applicationIds }, driveId: drive._id });
  if (apps.length === 0) throw ApiError.notFound('No matching drive applications found');

  for (const app of apps) {
    if (app.stage === 'rejected' && ['selected', 'offered'].includes(stage)) {
      throw ApiError.conflict(
        `Invalid stage transition from "rejected" to "${stage}" for application ${app._id}`
      );
    }
  }

  const updated = [];
  for (const app of apps) {
    app.stage = stage;
    app.stageHistory.push({ stage, changedBy: actor.id, changedAt: new Date(), note });
    await app.save();
    updated.push(app);
  }

  await AuditLog.create({
    actor: actor.id,
    action: 'drive.applications.stage_update',
    targetType: 'PlacementDrive',
    targetId: drive._id,
    metadata: { count: updated.length, stage, note },
  });

  return updated;
};

exports.listInterviews = async (driveId, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const filter = { driveId: drive._id };
  if (['company_hr', 'recruiter'].includes(actor.role)) {
    filter.companyId = actor.company;
  }
  return DriveInterview.find(filter)
    .populate({
      path: 'studentId',
      select: 'enrollmentNumber department user',
      populate: { path: 'user', select: 'name firstName lastName email' },
    })
    .sort({ scheduledAt: 1 })
    .lean();
};

exports.scheduleInterview = async (driveId, payload, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!payload.studentId || !payload.scheduledAt) {
    throw ApiError.badRequest('studentId and scheduledAt are required');
  }

  const start = new Date(payload.scheduledAt);
  const durationMinutes = Number(payload.durationMinutes || 45);
  const end = new Date(start.getTime() + durationMinutes * 60000);

  // Clash detection for the same student across active scheduled interviews
  const existingInterviews = await DriveInterview.find({
    studentId: payload.studentId,
    status: { $in: ['scheduled', 'rescheduled'] },
  }).lean();

  for (const existing of existingInterviews) {
    const exStart = new Date(existing.scheduledAt);
    const exEnd = new Date(exStart.getTime() + (existing.durationMinutes || 45) * 60000);
    if (start < exEnd && end > exStart) {
      throw ApiError.conflict(
        `Schedule clash detected: student already has a ${existing.roundType.replace(/_/g, ' ')} slot at ${exStart.toISOString()}`
      );
    }
  }

  const interview = await DriveInterview.create({
    driveId: drive._id,
    collegeId: drive.collegeId,
    applicationId: payload.applicationId || undefined,
    studentId: payload.studentId,
    companyId: payload.companyId || actor.company || undefined,
    companyName: payload.companyName || drive.attachedCompanies?.[0]?.companyName || 'Campus Panel',
    roundType: payload.roundType || 'technical_panel',
    panelName: payload.panelName || 'Panel A',
    scheduledAt: start,
    durationMinutes,
    mode: payload.mode || 'online',
    meetingLink: payload.meetingLink || '',
    venue: payload.venue || drive.venue || '',
    createdBy: actor.id,
  });

  if (payload.applicationId) {
    await DriveApplication.findByIdAndUpdate(payload.applicationId, {
      $set: { stage: payload.roundType === 'hr_interview' ? 'hr' : 'technical' },
    });
  }

  return interview;
};

exports.listOffers = async (driveId, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const filter = { driveId: drive._id };
  if (['company_hr', 'recruiter'].includes(actor.role)) {
    filter.companyId = actor.company;
  }
  return PlacementOffer.find(filter)
    .populate({
      path: 'studentId',
      select: 'enrollmentNumber department cgpa user',
      populate: { path: 'user', select: 'name firstName lastName email' },
    })
    .sort({ createdAt: -1 })
    .lean();
};

exports.releaseOffer = async (driveId, payload, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  if (!payload.studentId || !payload.roleTitle || payload.ctcLpa === undefined) {
    throw ApiError.badRequest('studentId, roleTitle, and ctcLpa are required');
  }

  const existingOffers = await PlacementOffer.find({
    collegeId: drive.collegeId,
    studentId: payload.studentId,
    status: { $in: ['released', 'accepted'] },
  }).lean();

  const policy = drive.eligibilityRules?.placementPolicy || 'single_offer';
  if (policy === 'single_offer' && existingOffers.length > 0) {
    throw ApiError.conflict('Single-offer policy violation: student already holds an active offer');
  }
  if (policy === 'dream_tier' && existingOffers.length > 0) {
    const maxExistingCtc = Math.max(...existingOffers.map((o) => Number(o.ctcLpa || 0)));
    if (Number(payload.ctcLpa) <= maxExistingCtc) {
      throw ApiError.conflict(
        `Dream-tier policy violation: new offer (${payload.ctcLpa} LPA) must exceed existing offer (${maxExistingCtc} LPA)`
      );
    }
  }

  const offer = await PlacementOffer.create({
    driveId: drive._id,
    collegeId: drive.collegeId,
    applicationId: payload.applicationId || undefined,
    studentId: payload.studentId,
    companyId: payload.companyId || actor.company || undefined,
    companyName: payload.companyName || drive.attachedCompanies?.[0]?.companyName || 'Partner Employer',
    roleTitle: payload.roleTitle,
    ctcLpa: Number(payload.ctcLpa),
    tier: payload.tier || (Number(payload.ctcLpa) >= 12 ? 'dream' : 'standard'),
    offerLetterUrl: payload.offerLetterUrl || '',
    acceptanceDeadline: payload.acceptanceDeadline ? new Date(payload.acceptanceDeadline) : new Date(Date.now() + 7 * 86400000),
    issuedBy: actor.id,
  });

  if (payload.applicationId) {
    await DriveApplication.findByIdAndUpdate(payload.applicationId, {
      $set: { stage: 'offered' },
      $push: { stageHistory: { stage: 'offered', changedBy: actor.id, note: `Offer released (${payload.ctcLpa} LPA)` } },
    });
  }

  await AuditLog.create({
    actor: actor.id,
    action: 'drive.offer.release',
    targetType: 'PlacementOffer',
    targetId: offer._id,
    metadata: { driveId: drive._id, studentId: payload.studentId, ctcLpa: offer.ctcLpa },
  });

  const student = await Student.findById(payload.studentId).select('user').lean();
  if (student?.user) {
    await Notification.create({
      user: student.user,
      title: 'Placement Offer Released',
      message: `Congratulations! ${offer.companyName} has released an offer for ${offer.roleTitle} (${offer.ctcLpa} LPA).`,
      type: 'placement',
    }).catch(() => {});
  }

  return offer;
};

exports.respondOffer = async (driveId, offerId, { status }, actor) => {
  await assertDriveAccess(driveId, actor);
  if (!['accepted', 'declined'].includes(status)) {
    throw ApiError.badRequest('status must be "accepted" or "declined"');
  }
  const offer = await PlacementOffer.findOne({ _id: offerId, driveId });
  if (!offer) throw ApiError.notFound('Offer not found');

  offer.status = status;
  offer.respondedAt = new Date();
  await offer.save();

  await AuditLog.create({
    actor: actor.id,
    action: `drive.offer.${status}`,
    targetType: 'PlacementOffer',
    targetId: offer._id,
    metadata: { driveId, studentId: offer.studentId },
  });

  return offer;
};

exports.getDriveStats = async (driveId, actor) => {
  const drive = await assertDriveAccess(driveId, actor);
  const [eligibility, applications, offers] = await Promise.all([
    exports.evaluateEligibility(driveId, null, actor),
    DriveApplication.find({ driveId: drive._id })
      .populate('studentId', 'department')
      .lean(),
    PlacementOffer.find({ driveId: drive._id })
      .populate('studentId', 'department')
      .lean(),
  ]);

  const ctcValues = offers.map((o) => Number(o.ctcLpa || 0)).filter((v) => v > 0).sort((a, b) => a - b);
  const highestCtc = ctcValues.length ? ctcValues[ctcValues.length - 1] : 0;
  const averageCtc = ctcValues.length
    ? Number((ctcValues.reduce((sum, v) => sum + v, 0) / ctcValues.length).toFixed(2))
    : 0;
  const mid = Math.floor(ctcValues.length / 2);
  const medianCtc = ctcValues.length
    ? ctcValues.length % 2 !== 0
      ? ctcValues[mid]
      : Number(((ctcValues[mid - 1] + ctcValues[mid]) / 2).toFixed(2))
    : 0;

  const eligibleCount = eligibility.summary.eligibleCount || 0;
  const participationRate = eligibleCount > 0 ? Math.min(100, Math.round((applications.length / eligibleCount) * 100)) : 0;

  // Branch-wise breakdown
  const branchMap = new Map();
  for (const s of eligibility.students) {
    const dept = s.department || 'General';
    if (!branchMap.has(dept)) {
      branchMap.set(dept, { department: dept, eligible: 0, applied: 0, offers: 0, placementRate: 0 });
    }
    if (s.eligible) branchMap.get(dept).eligible += 1;
  }
  for (const app of applications) {
    const dept = app.studentId?.department || 'General';
    if (branchMap.has(dept)) branchMap.get(dept).applied += 1;
  }
  for (const offer of offers) {
    const dept = offer.studentId?.department || 'General';
    if (branchMap.has(dept)) branchMap.get(dept).offers += 1;
  }
  const branchBreakdown = Array.from(branchMap.values()).map((row) => ({
    ...row,
    placementRate: row.eligible > 0 ? Math.round((row.offers / row.eligible) * 100) : 0,
  }));

  return {
    driveId: drive._id,
    title: drive.title,
    totalStudents: eligibility.summary.totalStudents,
    eligibleStudents: eligibleCount,
    totalApplications: applications.length,
    shortlistedCount: applications.filter((a) => !['applied', 'rejected'].includes(a.stage)).length,
    offersReleased: offers.length,
    offersAccepted: offers.filter((o) => o.status === 'accepted').length,
    participationRate,
    highestCtc,
    averageCtc,
    medianCtc,
    branchBreakdown,
  };
};

exports.getPlacementReports = async (query = {}, actor) => {
  const drives = await exports.listDrives(query, actor);
  const driveIds = drives.map((d) => d._id);

  const [applications, offers] = await Promise.all([
    DriveApplication.find({ driveId: { $in: driveIds } }).populate('studentId', 'department').lean(),
    PlacementOffer.find({ driveId: { $in: driveIds } }).populate('studentId', 'department').lean(),
  ]);

  const ctcValues = offers.map((o) => Number(o.ctcLpa || 0)).filter((v) => v > 0).sort((a, b) => a - b);
  const highestCtc = ctcValues.length ? ctcValues[ctcValues.length - 1] : 0;
  const averageCtc = ctcValues.length
    ? Number((ctcValues.reduce((s, v) => s + v, 0) / ctcValues.length).toFixed(2))
    : 0;

  const companySummaryMap = new Map();
  for (const offer of offers) {
    const key = offer.companyName || 'Partner Employer';
    if (!companySummaryMap.has(key)) {
      companySummaryMap.set(key, { companyName: key, offersCount: 0, acceptedCount: 0, maxCtc: 0, totalCtc: 0 });
    }
    const row = companySummaryMap.get(key);
    row.offersCount += 1;
    if (offer.status === 'accepted') row.acceptedCount += 1;
    row.maxCtc = Math.max(row.maxCtc, Number(offer.ctcLpa || 0));
    row.totalCtc += Number(offer.ctcLpa || 0);
  }

  const departmentSummaryMap = new Map();
  for (const app of applications) {
    const dept = app.studentId?.department || 'General';
    if (!departmentSummaryMap.has(dept)) {
      departmentSummaryMap.set(dept, { department: dept, applications: 0, offers: 0, accepted: 0 });
    }
    departmentSummaryMap.get(dept).applications += 1;
  }
  for (const offer of offers) {
    const dept = offer.studentId?.department || 'General';
    if (!departmentSummaryMap.has(dept)) {
      departmentSummaryMap.set(dept, { department: dept, applications: 0, offers: 0, accepted: 0 });
    }
    const row = departmentSummaryMap.get(dept);
    row.offers += 1;
    if (offer.status === 'accepted') row.accepted += 1;
  }

  return {
    summary: {
      totalDrives: drives.length,
      liveDrives: drives.filter((d) => d.status === 'live').length,
      totalApplications: applications.length,
      totalOffers: offers.length,
      acceptedOffers: offers.filter((o) => o.status === 'accepted').length,
      highestCtc,
      averageCtc,
    },
    drives,
    companySummary: Array.from(companySummaryMap.values()).map((c) => ({
      ...c,
      avgCtc: c.offersCount ? Number((c.totalCtc / c.offersCount).toFixed(2)) : 0,
    })),
    departmentSummary: Array.from(departmentSummaryMap.values()),
  };
};
