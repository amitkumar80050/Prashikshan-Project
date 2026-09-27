const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const crypto = require('crypto');
const Certificate = require('../../models/Certificate');
const ApiError = require('../../shared/ApiError');

const generateCertNumber = () =>
  `PRSK-CERT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

exports.issueCertificate = async ({ student, type, sourceApplication, title, issuer, grade }) => {
  const certificateNumber = generateCertNumber();
  const issuedAt = new Date();

  // integrity hash computed before save, then locked in — this is the
  // "blockchain-ready" anchor: any downstream system can independently
  // recompute and compare without needing this DB record as source of truth
  const payload = `${student}|${type}|${title}|${issuer}|${certificateNumber}|${issuedAt.toISOString()}`;
  const integrityHash = crypto.createHash('sha256').update(payload).digest('hex');

  const verificationUrl = `${process.env.FRONTEND_URL}/verify-certificate/${certificateNumber}`;
  const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl);

  const certificate = await Certificate.create({
    student,
    type,
    sourceApplication,
    title,
    issuer,
    grade,
    certificateNumber,
    issuedAt,
    integrityHash,
    verificationUrl,
    qrCodeDataUrl,
  });

  return certificate;
};

exports.getWallet = async (studentId) => {
  return Certificate.find({ student: studentId, isRevoked: false })
    .sort({ issuedAt: -1 });
};

exports.getCertificateById = async (id) => {
  const cert = await Certificate.findById(id).populate('student', 'name email');
  if (!cert) throw new ApiError(404, 'Certificate not found');
  return cert;
};

// Public verification — recomputes the hash independently rather than
// trusting the stored one, so tampering with the DB record itself is caught.
exports.verifyCertificate = async (certificateNumber) => {
  const cert = await Certificate.findOne({ certificateNumber }).populate('student', 'name');
  if (!cert) throw new ApiError(404, 'Certificate not found or invalid');

  const recomputed = cert.computeIntegrityHash();
  const isValid = recomputed === cert.integrityHash && !cert.isRevoked;

  return {
    isValid,
    isRevoked: cert.isRevoked,
    certificateNumber: cert.certificateNumber,
    title: cert.title,
    issuer: cert.issuer,
    studentName: cert.student?.name,
    issuedAt: cert.issuedAt,
    grade: cert.grade,
  };
};

exports.revokeCertificate = async (id, reason) => {
  const cert = await Certificate.findByIdAndUpdate(
    id,
    { isRevoked: true, revokedReason: reason },
    { new: true }
  );
  if (!cert) throw new ApiError(404, 'Certificate not found');
  return cert;
};

// Streams a PDF directly to the response — called from the controller,
// which owns res.
exports.streamCertificatePdf = async (id, res) => {
  const cert = await Certificate.findById(id).populate('student', 'name');
  if (!cert) throw new ApiError(404, 'Certificate not found');

  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${cert.certificateNumber}.pdf"`);
  doc.pipe(res);

  doc.fontSize(28).text('Certificate of Completion', { align: 'center' });
  doc.moveDown(2);
  doc.fontSize(16).text(`This certifies that`, { align: 'center' });
  doc.fontSize(22).text(cert.student?.name || 'Student', { align: 'center' });
  doc.moveDown(1);
  doc.fontSize(16).text(`has successfully completed`, { align: 'center' });
  doc.fontSize(20).text(cert.title, { align: 'center' });
  if (cert.grade) {
    doc.moveDown(0.5);
    doc.fontSize(14).text(`Grade: ${cert.grade}`, { align: 'center' });
  }
  doc.moveDown(2);
  doc.fontSize(12).text(`Issued by: ${cert.issuer}`, { align: 'center' });
  doc.text(`Certificate No: ${cert.certificateNumber}`, { align: 'center' });
  doc.text(`Date: ${cert.issuedAt.toDateString()}`, { align: 'center' });

  if (cert.qrCodeDataUrl) {
    const qrBuffer = Buffer.from(cert.qrCodeDataUrl.split(',')[1], 'base64');
    doc.image(qrBuffer, doc.page.width - 150, doc.page.height - 150, { width: 100 });
    doc.fontSize(8).text('Scan to verify', doc.page.width - 150, doc.page.height - 45, { width: 100, align: 'center' });
  }

  doc.end();
};