const Student = require('../models/Student');

exports.getStudentProfileId = async (userId) => {
  const student = await Student.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId } },
    { new: true, upsert: true, runValidators: true }
  ).select('_id');
  return student._id;
};
