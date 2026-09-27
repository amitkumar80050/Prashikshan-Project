const mongoose = require('mongoose');

const collegeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    type: {
      type: String,
      enum: ['government', 'private', 'autonomous', 'deemed'],
      default: 'private',
    },
    affiliation: { type: String, trim: true },
    university: { type: String, trim: true },

    address: {
      street: String,
      city: String,
      state: String,
      country: { type: String, default: 'India' },
      pincode: String,
    },

    contact: {
      phone: String,
      email: String,
      website: String,
    },

    accreditation: {
      naacGrade: { type: String, enum: ['A++', 'A+', 'A', 'B+', 'B', 'C', 'Not Accredited'] },
      nbaAccredited: { type: Boolean, default: false },
    },

    departments: [
      {
        name: { type: String, required: true, trim: true },
        code: String,
        head: String,
        establishedYear: Number,
      },
    ],

    placementCell: {
      name: String,
      email: String,
      phone: String,
    },

    isVerified: { type: Boolean, default: false },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: Date,

    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // the college_admin who owns this college
  },
  { timestamps: true }
);

collegeSchema.index({ name: 1 });
collegeSchema.index({ isVerified: 1 });

module.exports = mongoose.models.College || mongoose.model('College', collegeSchema);