const mongoose = require('mongoose');
const crypto = require('crypto');

const certificateSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    type: {
      type: String,
      enum: ['internship_completion', 'course_completion', 'training_completion', 'project_completion', 'custom'],
      required: true,
    },
    sourceApplication: { type: mongoose.Schema.Types.ObjectId }, // ref varies by type — kept loose intentionally
    title: { type: String, required: true },
    issuer: { type: String, required: true },
    certificateNumber: { type: String, required: true, unique: true },
    grade: String,
    issuedAt: { type: Date, default: Date.now },
    // --- Phase 18 additions ---
    qrCodeDataUrl: String,       // base64 QR image embedded in the PDF/wallet view
    verificationUrl: String,     // public URL the QR encodes
    integrityHash: { type: String, required: true }, // SHA-256 over immutable fields — "blockchain-ready" anchor
    pdfUrl: String,               // Cloudinary/S3 URL of the generated PDF
    isRevoked: { type: Boolean, default: false },
    revokedReason: String,
  },
  { timestamps: true }
);

// Deterministic hash over fields that must never silently change post-issue.
// Recomputed on verification; a mismatch means tampering.
certificateSchema.methods.computeIntegrityHash = function () {
  const payload = `${this.student}|${this.type}|${this.title}|${this.issuer}|${this.certificateNumber}|${this.issuedAt.toISOString()}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
};

module.exports = mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema);