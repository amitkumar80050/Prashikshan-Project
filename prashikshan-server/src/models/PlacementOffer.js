const mongoose = require('mongoose');

const placementOfferSchema = new mongoose.Schema(
  {
    driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'PlacementDrive', required: true, index: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, index: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'DriveApplication' },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    companyName: { type: String, required: true, trim: true },
    roleTitle: { type: String, required: true, trim: true },
    ctcLpa: { type: Number, required: true, min: 0 },
    tier: { type: String, enum: ['standard', 'dream', 'super_dream'], default: 'standard' },
    offerLetterUrl: { type: String, trim: true },
    acceptanceDeadline: { type: Date },
    status: {
      type: String,
      enum: ['released', 'accepted', 'declined', 'expired'],
      default: 'released',
      index: true,
    },
    respondedAt: { type: Date },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

placementOfferSchema.index({ driveId: 1, studentId: 1 });

module.exports = mongoose.models.PlacementOffer || mongoose.model('PlacementOffer', placementOfferSchema);
