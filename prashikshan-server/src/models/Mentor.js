const mongoose = require('mongoose');

const mentorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    college: { type: mongoose.Schema.Types.ObjectId, ref: 'College' },
    designation: String,
    department: String,
    expertise: [String],
    bio: String,
    experienceYears: { type: Number, default: 0 },
    linkedin: String,
    maxStudentsCapacity: { type: Number, default: 15 },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

mentorSchema.index({ expertise: 1, department: 1 });

module.exports = mongoose.model('Mentor', mentorSchema);