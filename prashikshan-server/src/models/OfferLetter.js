const mongoose = require('mongoose');

const offerLetterSchema = new mongoose.Schema(
  {
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'InternshipApplication', required: true, unique: true },
    position: { type: String, required: true },
    stipend: { amount: Number, currency: { type: String, default: 'INR' } },
    startDate: { type: Date, required: true },
    joiningDeadline: { type: Date, required: true }, // student must respond by this date
    terms: String,
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'expired'], default: 'pending' },
    respondedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.models.OfferLetter || mongoose.model('OfferLetter', offerLetterSchema);