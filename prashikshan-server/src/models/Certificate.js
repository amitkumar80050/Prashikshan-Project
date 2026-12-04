const mongoose = require('mongoose');
const crypto = require('crypto');

const certificateSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    recipientUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    recipientName: { type: String, required: true, trim: true },
    recipientEmail: { type: String, trim: true }, // Private: never exposed on public verification
    type: {
      type: String,
      enum: ['course_completion', 'internship_completion', 'project_completion', 'training_completion', 'custom', 'event_participation', 'hackathon_winner', 'hackathon_participation'],
      required: true,
      index: true,
    },
    sourceApplication: { type: mongoose.Schema.Types.ObjectId }, // ref varies by type
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    organization: { type: String, default: 'Prashikshan Platform', trim: true },
    issuerUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    issuerRole: {
      type: String,
      enum: ['trainer', 'mentor', 'company_hr', 'recruiter', 'college_admin', 'super_admin', 'system'],
      default: 'system',
    },
    certificateNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    grade: { type: String, trim: true },
    duration: { type: String, trim: true },
    skills: [{ type: String, trim: true }],
    description: { type: String, trim: true },
    issuedAt: { type: Date, default: Date.now, index: true },
    expiryDate: { type: Date },

    // Verification & Tamper Resistance
    qrCodeDataUrl: String,       // base64 QR image embedded in PDF & wallet
    verificationUrl: String,     // Public verifiable URL
    integrityHash: { type: String, required: true }, // SHA-256 over immutable fields
    pdfUrl: String,              // Downloadable/stored PDF URL

    // Visual & Status
    template: {
      type: String,
      enum: ['classic', 'modern', 'tech', 'academic', 'executive'],
      default: 'modern',
    },
    status: {
      type: String,
      enum: ['issued', 'revoked', 'pending_approval'],
      default: 'issued',
      index: true,
    },
    isRevoked: { type: Boolean, default: false, index: true },
    revokedReason: { type: String, trim: true },
    revokedAt: { type: Date },
    revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // Completion evidence & audit
    completionEvidence: {
      projectTitle: String,
      projectUrl: String,
      repositoryUrl: String,
      score: Number,
      maxScore: Number,
      percentage: Number,
      criteriaMet: [String],
      remarks: String,
    },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

// Deterministic hash over fields that must never silently change post-issue.
// Recomputed on verification; any mismatch means tampering.
certificateSchema.methods.computeIntegrityHash = function () {
  const studentId = this.student?._id
    ? this.student._id.toString()
    : this.student
    ? this.student.toString()
    : this.recipientUser?._id
    ? this.recipientUser._id.toString()
    : this.recipientUser
    ? this.recipientUser.toString()
    : '';
  const isoDate = this.issuedAt instanceof Date ? this.issuedAt.toISOString() : new Date(this.issuedAt).toISOString();
  const payload = `${studentId}|${this.type}|${this.title}|${this.issuer}|${this.certificateNumber}|${isoDate}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
};

module.exports = mongoose.models.Certificate || mongoose.model('Certificate', certificateSchema);