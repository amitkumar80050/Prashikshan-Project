const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const crypto = require('crypto');
const Certificate = require('../../models/Certificate');
const Student = require('../../models/Student');
const User = require('../../models/User');
const ApiError = require('../../shared/ApiError');
const notificationService = require('../notifications/notification.service');
const logger = require('../../config/logger');

/**
 * Generate a collision-resistant unique certificate identifier
 * Formatted by certificate type for instant recognizability
 */
const generateCertNumber = (type = 'course_completion') => {
  const prefixMap = {
    course_completion: 'PRASH-CRS',
    internship_completion: 'PRASH-INT',
    project_completion: 'PRASH-PRJ',
    training_completion: 'PRASH-TRN',
    event_participation: 'PRASH-EVT',
    hackathon_winner: 'PRASH-HCK-WIN',
    hackathon_participation: 'PRASH-HCK-PRT',
    custom: 'PRASH-CERT',
  };
  const prefix = prefixMap[type] || 'PRASH-CERT';
  const year = new Date().getFullYear();
  const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
  const timestampPart = Date.now().toString().slice(-4);
  return `${prefix}-${year}-${randomHex}${timestampPart}`;
};

/**
 * Resolve student profile and user details
 */
async function resolveRecipient(studentId, userId) {
  let studentDoc = null;
  let userDoc = null;

  if (studentId) {
    studentDoc = await Student.findById(studentId).populate('user');
    if (studentDoc && studentDoc.user) {
      userDoc = studentDoc.user;
    }
  }

  if (!userDoc && userId) {
    userDoc = await User.findById(userId);
    if (userDoc) {
      studentDoc = await Student.findOne({ user: userDoc._id });
    }
  }

  if (!studentDoc && !userDoc && studentId) {
    // Check if studentId was actually a User ID
    userDoc = await User.findById(studentId);
    if (userDoc) {
      studentDoc = await Student.findOne({ user: userDoc._id });
    }
  }

  return { studentDoc, userDoc };
}

/**
 * Issue / generate a verifiable certificate
 */
exports.issueCertificate = async (data, issuerUser = null) => {
  const {
    student: rawStudent,
    userId,
    type = 'course_completion',
    sourceApplication,
    title,
    issuer: rawIssuer,
    organization = 'Prashikshan Platform',
    grade,
    duration,
    skills = [],
    description,
    template = 'modern',
    expiryDate,
    completionEvidence,
    metadata,
  } = data;

  if (!title) {
    throw new ApiError(400, 'Certificate title is required');
  }

  const { studentDoc, userDoc } = await resolveRecipient(rawStudent, userId);

  let recipientName = data.recipientName;
  let recipientEmail = data.recipientEmail;

  if (!recipientName) {
    if (userDoc) {
      recipientName = [userDoc.firstName, userDoc.lastName].filter(Boolean).join(' ') || userDoc.name || 'Student';
    } else if (studentDoc && studentDoc.enrollmentNumber) {
      recipientName = `Student (${studentDoc.enrollmentNumber})`;
    } else {
      recipientName = 'Recipient';
    }
  }

  if (!recipientEmail && userDoc?.email) {
    recipientEmail = userDoc.email;
  }

  const issuerName =
    rawIssuer ||
    (issuerUser
      ? [issuerUser.firstName, issuerUser.lastName].filter(Boolean).join(' ') || issuerUser.name
      : 'Prashikshan Certification Authority');

  const issuerRole = issuerUser?.role || data.issuerRole || 'system';
  const certificateNumber = data.certificateNumber || generateCertNumber(type);
  const issuedAt = data.issuedAt ? new Date(data.issuedAt) : new Date();

  // Public verification URL
  const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const verificationUrl = `${frontendBaseUrl}/verify-certificate/${certificateNumber}`;

  // Generate high-resolution QR code
  const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: 256,
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  // Calculate cryptographic integrity hash over immutable core parameters
  const studentIdentifier = studentDoc ? studentDoc._id.toString() : userDoc ? userDoc._id.toString() : '';
  const payload = `${studentIdentifier}|${type}|${title}|${issuerName}|${certificateNumber}|${issuedAt.toISOString()}`;
  const integrityHash = crypto.createHash('sha256').update(payload).digest('hex');

  const certificate = await Certificate.create({
    student: studentDoc ? studentDoc._id : undefined,
    recipientUser: userDoc ? userDoc._id : undefined,
    recipientName,
    recipientEmail,
    type,
    sourceApplication,
    title,
    issuer: issuerName,
    organization,
    issuerUser: issuerUser ? issuerUser._id : undefined,
    issuerRole,
    certificateNumber,
    grade,
    duration,
    skills: Array.isArray(skills) ? skills : typeof skills === 'string' ? skills.split(',').map((s) => s.trim()) : [],
    description,
    issuedAt,
    expiryDate: expiryDate ? new Date(expiryDate) : undefined,
    qrCodeDataUrl,
    verificationUrl,
    integrityHash,
    template,
    completionEvidence,
    metadata,
  });

  // Dispatch In-App Notification & Socket Event if user exists
  if (userDoc) {
    try {
      await notificationService.create({
        recipient: userDoc._id,
        type: 'certificate_issued',
        title: 'New Certificate Issued!',
        body: `Congratulations! Your certificate for "${title}" has been issued and added to your wallet.`,
        link: '/certificates',
        sendEmailToo: Boolean(recipientEmail),
        recipientEmail,
        recipientName,
      });
    } catch (notifErr) {
      logger.warn(`Failed to send certificate notification: ${notifErr.message}`);
    }
  }

  return certificate;
};

/**
 * Get certificates in student wallet with optional filters
 */
exports.getWallet = async (studentOrUserId, filters = {}) => {
  const query = { isRevoked: false };

  // Match either student ObjectId or recipientUser ObjectId
  const { studentDoc, userDoc } = await resolveRecipient(studentOrUserId, studentOrUserId);

  const orConditions = [];
  if (studentDoc) orConditions.push({ student: studentDoc._id });
  if (userDoc) orConditions.push({ recipientUser: userDoc._id });
  if (orConditions.length === 0 && studentOrUserId) {
    orConditions.push({ student: studentOrUserId }, { recipientUser: studentOrUserId });
  }

  if (orConditions.length > 0) {
    query.$or = orConditions;
  }

  if (filters.type && filters.type !== 'all') {
    query.type = filters.type;
  }

  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$and = query.$and || [];
    query.$and.push({
      $or: [
        { title: searchRegex },
        { issuer: searchRegex },
        { certificateNumber: searchRegex },
        { skills: searchRegex },
      ],
    });
  }

  const standardCerts = await Certificate.find(query)
    .populate('student')
    .populate('recipientUser', 'firstName lastName email avatar')
    .sort({ issuedAt: -1 });

  let trainingCerts = [];
  try {
    const TrainingCertificate = require('../../models/TrainingCertificate');
    const studentId = studentDoc ? studentDoc._id : studentOrUserId;
    if (studentId && (!filters.type || filters.type === 'all' || filters.type === 'course_completion' || filters.type === 'training_completion')) {
      const tDocs = await TrainingCertificate.find({ studentId })
        .populate('courseId', 'title category description')
        .populate({ path: 'studentId', populate: { path: 'user', select: 'firstName lastName email avatar' } });

      trainingCerts = tDocs.map((t) => ({
        _id: t._id,
        certificateNumber: t.certificateNumber,
        title: t.courseId?.title || 'Training Program Completion',
        recipientName: [t.studentId?.user?.firstName, t.studentId?.user?.lastName].filter(Boolean).join(' ') || t.studentId?.enrollmentNumber || 'Verified Student',
        recipientUser: t.studentId?.user,
        student: t.studentId,
        issuer: 'Prashikshan LMS & Training Academy',
        organization: 'Prashikshan Platform',
        issuerRole: 'trainer',
        issuedAt: t.issuedAt,
        skills: [t.courseId?.category || 'Applied Industry Skills'],
        description: t.courseId?.description || 'Successfully met all academic and practical requirements for course completion.',
        type: 'course_completion',
        template: 'academic',
        pdfUrl: t.pdfUrl,
        isValid: true,
        isRevoked: false,
        isTampered: false,
        verificationUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-certificate/${t.certificateNumber}`,
      }));
    }
  } catch (err) {
    // Ignore training certificate merge failure
  }

  return [...standardCerts, ...trainingCerts];
};

/**
 * Get certificates issued by a trainer/mentor/company/college/admin
 */
exports.getIssuedCertificates = async (issuerUserId, filters = {}) => {
  const query = {};

  if (filters.role !== 'super_admin' && issuerUserId) {
    query.issuerUser = issuerUserId;
  }

  if (filters.type && filters.type !== 'all') {
    query.type = filters.type;
  }

  if (filters.search) {
    const searchRegex = new RegExp(filters.search, 'i');
    query.$or = [
      { title: searchRegex },
      { recipientName: searchRegex },
      { certificateNumber: searchRegex },
    ];
  }

  return Certificate.find(query)
    .populate('recipientUser', 'firstName lastName email')
    .sort({ issuedAt: -1 });
};

/**
 * Aggregate certificate statistics
 */
exports.getStats = async (studentOrUserId, role) => {
  const query = {};

  if (role === 'student' && studentOrUserId) {
    const { studentDoc, userDoc } = await resolveRecipient(studentOrUserId, studentOrUserId);
    const orConditions = [];
    if (studentDoc) orConditions.push({ student: studentDoc._id });
    if (userDoc) orConditions.push({ recipientUser: userDoc._id });
    if (orConditions.length > 0) query.$or = orConditions;
  } else if (role !== 'super_admin' && studentOrUserId) {
    query.issuerUser = studentOrUserId;
  }

  const [total, courseCount, internshipCount, projectCount, trainingCount, revokedCount] = await Promise.all([
    Certificate.countDocuments({ ...query, isRevoked: false }),
    Certificate.countDocuments({ ...query, type: 'course_completion', isRevoked: false }),
    Certificate.countDocuments({ ...query, type: 'internship_completion', isRevoked: false }),
    Certificate.countDocuments({ ...query, type: 'project_completion', isRevoked: false }),
    Certificate.countDocuments({ ...query, type: 'training_completion', isRevoked: false }),
    Certificate.countDocuments({ ...query, isRevoked: true }),
  ]);

  return {
    total,
    courseCount,
    internshipCount,
    projectCount,
    trainingCount,
    revokedCount,
  };
};

/**
 * Fetch a single certificate by ID
 */
exports.getCertificateById = async (id) => {
  const mongoose = require('mongoose');
  let cert = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    cert = await Certificate.findById(id)
      .populate('student')
      .populate('recipientUser', 'firstName lastName email avatar')
      .populate('issuerUser', 'firstName lastName email role');
  }

  if (!cert) {
    const TrainingCertificate = require('../../models/TrainingCertificate');
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { certificateNumber: id };
    const trainingCert = await TrainingCertificate.findOne(query)
      .populate({ path: 'studentId', populate: { path: 'user', select: 'firstName lastName email avatar' } })
      .populate('courseId', 'title category description');

    if (trainingCert) {
      const studentName =
        [
          trainingCert.studentId?.user?.firstName,
          trainingCert.studentId?.user?.lastName,
        ]
          .filter(Boolean)
          .join(' ') ||
        trainingCert.studentId?.enrollmentNumber ||
        'Verified Student';

      return {
        _id: trainingCert._id,
        certificateNumber: trainingCert.certificateNumber,
        title: trainingCert.courseId?.title || 'Training Program Completion',
        recipientName: studentName,
        recipientUser: trainingCert.studentId?.user,
        student: trainingCert.studentId,
        issuer: 'Prashikshan LMS & Training Academy',
        organization: 'Prashikshan Platform',
        issuerRole: 'trainer',
        issuedAt: trainingCert.issuedAt,
        skills: [trainingCert.courseId?.category || 'Applied Industry Skills'],
        description: trainingCert.courseId?.description || 'Successfully met all academic and practical requirements for course completion.',
        type: 'training_completion',
        template: 'academic',
        pdfUrl: trainingCert.pdfUrl,
        isValid: true,
        isRevoked: false,
        isTampered: false,
        verificationUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-certificate/${trainingCert.certificateNumber}`,
      };
    }
  }

  if (!cert) throw new ApiError(404, 'Certificate not found');
  return cert;
};

/**
 * Public Verification Endpoint
 * Recomputes cryptographic hash to verify tamper-resistance
 * Strives for maximum security with ZERO unnecessary PII exposure.
 */
exports.verifyCertificate = async (certificateNumber) => {
  if (!certificateNumber) {
    throw new ApiError(400, 'Certificate number is required for verification');
  }

  const cleanNumber = String(certificateNumber).trim();
  const escaped = cleanNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  let cert = await Certificate.findOne({
    certificateNumber: { $regex: new RegExp(`^${escaped}$`, 'i') },
  })
    .populate('student')
    .populate('recipientUser', 'firstName lastName');

  // If not found and input is at least 6 characters, check partial match
  if (!cert && cleanNumber.length >= 6) {
    cert = await Certificate.findOne({
      certificateNumber: { $regex: new RegExp(`${escaped}`, 'i') },
    })
      .populate('student')
      .populate('recipientUser', 'firstName lastName');
  }

  // Fallback to TrainingCertificate collection if not in Certificate collection
  if (!cert) {
    const TrainingCertificate = require('../../models/TrainingCertificate');
    const trainingCert = await TrainingCertificate.findOne({
      certificateNumber: { $regex: new RegExp(`^${escaped}$`, 'i') },
    })
      .populate({ path: 'studentId', populate: { path: 'user', select: 'firstName lastName' } })
      .populate('courseId', 'title category');

    if (trainingCert) {
      const studentName =
        [
          trainingCert.studentId?.user?.firstName,
          trainingCert.studentId?.user?.lastName,
        ]
          .filter(Boolean)
          .join(' ') ||
        trainingCert.studentId?.enrollmentNumber ||
        'Verified Student';

      return {
        isValid: true,
        isTampered: false,
        isRevoked: false,
        certificateNumber: trainingCert.certificateNumber,
        type: 'course_completion',
        title: trainingCert.courseId?.title || 'Training Program Completion',
        recipientName: studentName,
        issuer: 'Prashikshan LMS & Training Academy',
        organization: 'Prashikshan Platform',
        issuerRole: 'trainer',
        issuedAt: trainingCert.issuedAt,
        skills: [trainingCert.courseId?.category || 'Applied Industry Skills'],
        description: 'Successfully met all academic and practical requirements for course completion.',
        template: 'academic',
        pdfUrl: trainingCert.pdfUrl,
        verificationUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-certificate/${trainingCert.certificateNumber}`,
      };
    }
  }

  if (!cert) {
    throw new ApiError(404, 'Certificate not found or invalid');
  }

  const recomputedHash = cert.computeIntegrityHash();
  const isHashValid = recomputedHash === cert.integrityHash;
  const isValid = isHashValid && !cert.isRevoked;

  // Derive recipient display name safely without revealing personal identity documents
  let recipientDisplayName = cert.recipientName;
  if (!recipientDisplayName) {
    if (cert.recipientUser) {
      recipientDisplayName = [cert.recipientUser.firstName, cert.recipientUser.lastName].filter(Boolean).join(' ');
    } else if (cert.student?.user?.firstName) {
      recipientDisplayName = [cert.student.user.firstName, cert.student.user.lastName].filter(Boolean).join(' ');
    } else {
      recipientDisplayName = 'Verified Student';
    }
  }

  // Privacy-safe response (Strictly no email, phone, private address, or internal DB credentials)
  return {
    isValid,
    isTampered: !isHashValid,
    isRevoked: Boolean(cert.isRevoked),
    revokedReason: cert.isRevoked ? cert.revokedReason : undefined,
    revokedAt: cert.isRevoked ? cert.revokedAt : undefined,
    certificateNumber: cert.certificateNumber,
    type: cert.type,
    title: cert.title,
    recipientName: recipientDisplayName,
    issuer: cert.issuer,
    organization: cert.organization,
    issuerRole: cert.issuerRole,
    issuedAt: cert.issuedAt,
    expiryDate: cert.expiryDate,
    grade: cert.grade,
    duration: cert.duration,
    skills: cert.skills || [],
    description: cert.description,
    template: cert.template,
    verificationUrl: cert.verificationUrl,
    qrCodeDataUrl: cert.qrCodeDataUrl,
    integrityHash: cert.integrityHash,
    completionEvidence: cert.completionEvidence
      ? {
          projectTitle: cert.completionEvidence.projectTitle,
          score: cert.completionEvidence.score,
          maxScore: cert.completionEvidence.maxScore,
          percentage: cert.completionEvidence.percentage,
          criteriaMet: cert.completionEvidence.criteriaMet,
          remarks: cert.completionEvidence.remarks,
        }
      : undefined,
  };
};

/**
 * Revoke certificate with reason
 */
exports.revokeCertificate = async (id, reason, revokingUser = null) => {
  const cert = await Certificate.findByIdAndUpdate(
    id,
    {
      isRevoked: true,
      status: 'revoked',
      revokedReason: reason || 'Certificate revoked by issuing authority',
      revokedAt: new Date(),
      revokedBy: revokingUser?._id,
    },
    { new: true }
  );

  if (!cert) throw new ApiError(404, 'Certificate not found');

  if (cert.recipientUser) {
    try {
      await notificationService.create({
        recipient: cert.recipientUser,
        type: 'certificate_revoked',
        title: 'Certificate Revoked',
        body: `Your certificate "${cert.title}" (${cert.certificateNumber}) has been revoked. Reason: ${cert.revokedReason}`,
        link: '/certificates',
      });
    } catch (err) {
      logger.warn(`Failed to notify revocation: ${err.message}`);
    }
  }

  return cert;
};

/**
 * Stream high quality landscape PDF certificate
 */
exports.streamCertificatePdf = async (id, res) => {
  const cert = await Certificate.findById(id)
    .populate('student')
    .populate('recipientUser', 'firstName lastName');

  if (!cert) throw new ApiError(404, 'Certificate not found');

  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margins: { top: 30, bottom: 30, left: 30, right: 30 },
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="Prashikshan-Certificate-${cert.certificateNumber}.pdf"`
  );
  doc.pipe(res);

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;

  // Background tint
  doc.rect(0, 0, pageWidth, pageHeight).fill('#F8FAFC');

  // Outer primary border
  doc.rect(20, 20, pageWidth - 40, pageHeight - 40).lineWidth(4).stroke('#0F172A');

  // Inner luxury gold accent border
  doc.rect(28, 28, pageWidth - 56, pageHeight - 56).lineWidth(1.5).stroke('#D97706');

  // Header Branding
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#64748B').text('PRASHIKSHAN ACADEMIA-INDUSTRY INTERFACE', 0, 52, {
    align: 'center',
    characterSpacing: 2,
  });

  // Certificate Heading
  const typeHeaders = {
    course_completion: 'CERTIFICATE OF COURSE COMPLETION',
    internship_completion: 'CERTIFICATE OF INTERNSHIP EXCELLENCE',
    project_completion: 'CERTIFICATE OF PROJECT ACHIEVEMENT',
    training_completion: 'CERTIFICATE OF TRAINING COMPLETION',
    custom: 'CERTIFICATE OF ACADEMIC ACHIEVEMENT',
  };
  const mainTitle = typeHeaders[cert.type] || 'CERTIFICATE OF COMPLETION';

  doc.fontSize(22).font('Helvetica-Bold').fillColor('#0F172A').text(mainTitle, 0, 75, {
    align: 'center',
    characterSpacing: 1,
  });

  // Decorative divider line
  doc.moveTo(pageWidth / 2 - 120, 108).lineTo(pageWidth / 2 + 120, 108).lineWidth(2).stroke('#D97706');

  // Recipient introductory text
  doc.fontSize(12).font('Helvetica').fillColor('#475569').text('This is proudly awarded to', 0, 126, {
    align: 'center',
  });

  // Recipient Name
  const recipientName =
    cert.recipientName ||
    (cert.recipientUser
      ? [cert.recipientUser.firstName, cert.recipientUser.lastName].filter(Boolean).join(' ')
      : 'Honored Recipient');

  doc.fontSize(26).font('Helvetica-Bold').fillColor('#1E293B').text(recipientName, 0, 150, {
    align: 'center',
  });

  // Accomplishment text
  const actionTexts = {
    course_completion: 'for demonstrating outstanding proficiency and successfully completing the curriculum of',
    internship_completion: 'for exemplary dedication, professionalism and successful completion of the internship in',
    project_completion: 'for stellar technical execution and successfully architecting the live project',
    training_completion: 'for active participation, technical rigor and mastering the industry training program in',
  };
  const actionText = actionTexts[cert.type] || 'for successfully completing all prescribed requirements for';

  doc.fontSize(12).font('Helvetica').fillColor('#475569').text(actionText, 60, 192, {
    align: 'center',
    width: pageWidth - 120,
  });

  // Program / Certificate Title
  doc.fontSize(20).font('Helvetica-Bold').fillColor('#0F172A').text(cert.title, 60, 218, {
    align: 'center',
    width: pageWidth - 120,
  });

  // Grade & Duration badges line
  let metaParts = [];
  if (cert.grade) metaParts.push(`Grade: ${cert.grade}`);
  if (cert.duration) metaParts.push(`Duration: ${cert.duration}`);
  if (cert.organization) metaParts.push(`Organization: ${cert.organization}`);
  if (metaParts.length > 0) {
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#B45309').text(metaParts.join('   •   '), 0, 252, {
      align: 'center',
    });
  }

  // Skills row
  if (cert.skills && cert.skills.length > 0) {
    doc.fontSize(10).font('Helvetica').fillColor('#64748B').text(
      `Verified Competencies: ${cert.skills.slice(0, 6).join(', ')}`,
      60,
      276,
      { align: 'center', width: pageWidth - 120 }
    );
  }

  // Dual Signatures Section
  const sigY = pageHeight - 150;

  // Left Signature: Authorized Officer / College / Organization
  doc.moveTo(80, sigY + 35).lineTo(260, sigY + 35).lineWidth(1).stroke('#94A3B8');
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#1E293B').text(cert.organization || 'Prashikshan Platform', 80, sigY + 42, {
    width: 180,
    align: 'center',
  });
  doc.fontSize(9).font('Helvetica').fillColor('#64748B').text('Authorizing Institution / Body', 80, sigY + 56, {
    width: 180,
    align: 'center',
  });

  // Center Seal / Badge
  doc.circle(pageWidth / 2, sigY + 30, 24).lineWidth(2).stroke('#D97706');
  doc.fontSize(8).font('Helvetica-Bold').fillColor('#D97706').text('VERIFIED', pageWidth / 2 - 20, sigY + 26, {
    width: 40,
    align: 'center',
  });

  // Right Signature: Issuer
  doc.moveTo(pageWidth - 260, sigY + 35).lineTo(pageWidth - 80, sigY + 35).lineWidth(1).stroke('#94A3B8');
  doc.fontSize(11).font('Helvetica-Bold').fillColor('#1E293B').text(cert.issuer, pageWidth - 260, sigY + 42, {
    width: 180,
    align: 'center',
  });
  doc.fontSize(9).font('Helvetica').fillColor('#64748B').text('Lead Trainer / Project Supervisor', pageWidth - 260, sigY + 56, {
    width: 180,
    align: 'center',
  });

  // Footer & Tamper Proofing Section
  const footerY = pageHeight - 75;

  // Embed QR code on bottom right if available
  if (cert.qrCodeDataUrl) {
    try {
      const qrBuffer = Buffer.from(cert.qrCodeDataUrl.split(',')[1], 'base64');
      doc.image(qrBuffer, pageWidth - 105, footerY - 5, { width: 55 });
      doc.fontSize(7).font('Helvetica').fillColor('#64748B').text('Scan to Verify', pageWidth - 105, footerY + 52, {
        width: 55,
        align: 'center',
      });
    } catch (e) {
      logger.warn(`QR embedding warning in PDF: ${e.message}`);
    }
  }

  // Certificate ID & Date on bottom left
  doc.fontSize(9).font('Helvetica-Bold').fillColor('#0F172A').text(
    `Certificate ID: ${cert.certificateNumber}`,
    40,
    footerY
  );
  doc.fontSize(8).font('Helvetica').fillColor('#64748B').text(
    `Issued On: ${new Date(cert.issuedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`,
    40,
    footerY + 14
  );
  doc.fontSize(7).font('Helvetica').fillColor('#94A3B8').text(
    `Tamper-Resistant Fingerprint: ${cert.integrityHash.slice(0, 32)}...`,
    40,
    footerY + 28
  );

  doc.end();
};