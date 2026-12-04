const crypto = require('crypto');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');
const cloudinary = require('../config/cloudinary');

/**
 * Generates a collision-resistant certificate number, a verification
 * hash (blockchain-ready — this hash is what would be anchored on-chain
 * in a future phase, without needing to change the schema now), a QR
 * code pointing at the public verification URL, and a downloadable PDF —
 * then uploads both the QR and PDF to Cloudinary and returns their URLs.
 */
function generateCertificateNumber(prefix = 'PRASH') {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}-${year}-${random}`;
}

function generateVerificationHash(payload) {
  return crypto.createHash('sha256').update(JSON.stringify(payload)).digest('hex');
}

async function uploadBufferToCloudinary(buffer, folder, resourceType = 'image') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: resourceType }, (err, result) =>
      err ? reject(err) : resolve(result)
    );
    stream.end(buffer);
  });
}

async function generateQrCode(verificationUrl) {
  const buffer = await QRCode.toBuffer(verificationUrl, { width: 300, margin: 1 });
  const uploadResult = await uploadBufferToCloudinary(buffer, 'prashikshan/certificates/qr', 'image');
  return { buffer, url: uploadResult.secure_url };
}

function generatePdfBuffer({ studentName, title, type, certificateNumber, issuedAt, qrCodeBuffer }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 50 });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Border
    doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(2).stroke('#161B3A');

    doc.fontSize(12).fillColor('#4A5490').text('PRASHIKSHAN', 0, 60, { align: 'center' });
    doc.fontSize(28).fillColor('#161B3A').font('Helvetica-Bold').text('Certificate of Completion', 0, 90, { align: 'center' });

    doc.fontSize(14).font('Helvetica').fillColor('#161B3A').text('This certifies that', 0, 160, { align: 'center' });
    doc.fontSize(24).font('Helvetica-Bold').text(studentName, 0, 190, { align: 'center' });
    doc
      .fontSize(14)
      .font('Helvetica')
      .text(`has successfully completed the ${type}`, 0, 230, { align: 'center' });
    doc.fontSize(18).font('Helvetica-Bold').text(title, 0, 255, { align: 'center' });

    doc.fontSize(10).font('Helvetica').fillColor('#4A5490');
    doc.text(`Certificate No: ${certificateNumber}`, 60, doc.page.height - 100);
    doc.text(`Issued: ${new Date(issuedAt).toLocaleDateString()}`, 60, doc.page.height - 85);

    doc.image(qrCodeBuffer, doc.page.width - 150, doc.page.height - 155, { width: 100 });
    doc.fontSize(8).text('Scan to verify', doc.page.width - 150, doc.page.height - 50, {
      width: 100,
      align: 'center',
    });

    doc.end();
  });
}

/**
 * High-level entry point used by every module that issues a certificate
 * (training-certificates for LMS completions, internships for completion
 * certs, etc.). Returns everything needed to populate the shared
 * Certificate model.
 */
async function issueCertificate({
  studentName,
  title,
  type,
  referenceId,
  clientUrl,
  certificateNumber = generateCertificateNumber(),
  issuedAt = new Date(),
}) {
  const verificationHash = generateVerificationHash({
    certificateNumber,
    referenceId,
    type,
    issuedAt: issuedAt.getTime(),
  });
  const verificationUrl = `${clientUrl}/verify-certificate/${certificateNumber}`;

  const qrCode = await generateQrCode(verificationUrl);
  const pdfBuffer = await generatePdfBuffer({
    studentName,
    title,
    type,
    certificateNumber,
    issuedAt,
    qrCodeBuffer: qrCode.buffer,
  });
  const pdfUpload = await uploadBufferToCloudinary(pdfBuffer, 'prashikshan/certificates/pdf', 'raw');

  return {
    certificateNumber,
    issuedAt,
    verificationHash,
    qrCodeUrl: qrCode.url,
    pdfUrl: pdfUpload.secure_url,
  };
}

module.exports = { issueCertificate, generateCertificateNumber, generateVerificationHash };