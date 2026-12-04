const CourseProgress = require('../../models/CourseProgress');
const Assignment = require('../../models/Assignment');
const AssignmentSubmission = require('../../models/AssignmentSubmission');
const Course = require('../../models/Course');
const Batch = require('../../models/Batch');
const Student = require('../../models/Student');

exports.getStudentDashboard = async (userId) => {
  const student = await Student.findOne({ user: userId });
  if (!student) return { enrolledCourses: [], upcomingAssignments: [] };
  const studentId = student._id;
  const progressRecords = await CourseProgress.find({ studentId }).populate('courseId', 'title category thumbnailUrl');

  const enrolledCourseIds = progressRecords.map((p) => p.courseId._id);

  const upcomingAssignments = await Assignment.find({
    courseId: { $in: enrolledCourseIds },
    status: 'published',
    dueDate: { $gte: new Date() },
  }).sort('dueDate').limit(5);

  const submittedAssignmentIds = await AssignmentSubmission.find({ studentId }).distinct('assignmentId');

  return {
    enrolledCourses: progressRecords.map((p) => ({
      course: p.courseId,
      percentComplete: p.percentComplete,
      completedAt: p.completedAt,
      lastAccessedAt: p.lastAccessedAt,
    })),
    upcomingAssignments: upcomingAssignments.map((a) => ({
      ...a.toObject(),
      isSubmitted: submittedAssignmentIds.some((id) => id.toString() === a._id.toString()),
    })),
  };
};

exports.getInstructorDashboard = async (trainerId) => {
  const courses = await Course.find({ trainerId });
  const courseIds = courses.map((c) => c._id);

  const batches = await Batch.find({ courseId: { $in: courseIds } });

  const [pendingAssignmentGrading, avgProgress] = await Promise.all([
    AssignmentSubmission.countDocuments({
      status: 'submitted',
      assignmentId: { $in: await Assignment.find({ courseId: { $in: courseIds } }).distinct('_id') },
    }),
    CourseProgress.aggregate([
      { $match: { courseId: { $in: courseIds } } },
      { $group: { _id: '$courseId', avgPercent: { $avg: '$percentComplete' } } },
    ]),
  ]);

  return {
    totalCourses: courses.length,
    totalBatches: batches.length,
    totalStudents: [...new Set(batches.flatMap((b) => b.studentIds.map(String)))].length,
    pendingAssignmentGrading,
    courseCompletionRates: avgProgress.map((row) => ({
      courseId: row._id,
      avgPercentComplete: Math.round(row.avgPercent),
    })),
  };
};
