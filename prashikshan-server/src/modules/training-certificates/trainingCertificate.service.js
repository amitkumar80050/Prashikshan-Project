const crypto = require('crypto');
const TrainingCertificate = require('../../models/TrainingCertificate');
const Course = require('../../models/Course');
const ApiError = require('../../shared/ApiError');
const Student = require('../../models/Student');
const notificationService = require('../notifications/notification.service');
const certificateGenerator = require('../../utils/certificateGenerator');
const { clientUrl } = require('../../config/env');

function generateCertificateNumber() {
  const year = new Date().getFullYear();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `PRASH-LMS-${year}-${random}`;
}

async function findCertificateStudent(studentId) {
  if (!studentId) return null;

  const projection = 'enrollmentNumber user';
  const populateUser = { path: 'user', select: 'firstName lastName' };
  const student = await Student.findById(studentId).select(projection).populate(populateUser).lean();
  if (student) return student;

  // Older seeded certificates stored a User ID in the Student reference.
  return Student.findOne({ user: studentId }).select(projection).populate(populateUser).lean();
}

/**
 * Called by progressTracker once a student's CourseProgress hits 100%.
 * Idempotent — the unique (studentId, courseId) index means a duplicate
 * completion event just resolves to the existing certificate.
 */
exports.issueForCompletion = async (studentId, courseId, batchId) => {
  const existing = await TrainingCertificate.findOne({ studentId, courseId });
  if (existing) return existing;

  const [student, course] = await Promise.all([
    Student.findById(studentId).select('user enrollmentNumber').populate('user', 'firstName lastName'),
    Course.findById(courseId).select('title'),
  ]);
  if (!student) throw ApiError.notFound('Student not found');
  if (!course) throw ApiError.notFound('Course not found');

  const studentName = [student.user?.firstName, student.user?.lastName].filter(Boolean).join(' ')
    || student.enrollmentNumber
    || 'Student';
  const certificateNumber = generateCertificateNumber();
  const generated = await certificateGenerator.issueCertificate({
    studentName,
    title: course.title,
    type: 'course',
    referenceId: `${studentId}:${courseId}`,
    clientUrl,
    certificateNumber,
  });

  const certificate = await TrainingCertificate.create({
    studentId,
    courseId,
    batchId,
    certificateNumber: generated.certificateNumber,
    issuedAt: generated.issuedAt,
    pdfUrl: generated.pdfUrl,
  });
  if (student.user) {
    await notificationService.create({
      recipient: student.user._id,
      type: 'certificate_issued',
      title: 'Course certificate issued',
      body: 'Your course completion certificate is ready to view.',
      link: '/certificates',
    });
  }
  return certificate;
};

exports.listForStudent = async (studentId) => {
  const profile = await Student.findById(studentId).select('user');
  const studentIds = [studentId];
  if (profile?.user) studentIds.push(profile.user);

  const certificates = await TrainingCertificate.find({ studentId: { $in: studentIds } })
    .populate('courseId', 'title category')
    .sort('-issuedAt')
    .lean();
  return Promise.all(certificates.map(async (certificate) => {
    certificate.studentId = await findCertificateStudent(certificate.studentId);
    return certificate;
  }));
};

exports.listForCourse = async (courseId, trainerId) => {
  if (!(await Course.exists({ _id: courseId, trainerId }))) {
    throw ApiError.notFound('Course not found');
  }
  const certificates = await TrainingCertificate.find({ courseId })
    .select('studentId courseId batchId certificateNumber issuedAt pdfUrl')
    .populate('courseId', 'title category')
    .sort('-issuedAt')
    .lean();
  return Promise.all(certificates.map(async (certificate) => {
    certificate.studentId = await findCertificateStudent(certificate.studentId);
    return certificate;
  }));
};

exports.verifyByCertificateNumber = async (certificateNumber) => {
  const certificate = await TrainingCertificate.findOne({ certificateNumber })
    .select('certificateNumber issuedAt studentId courseId pdfUrl')
    .populate('courseId', 'title category')
    .lean();
  if (certificate) certificate.studentId = await findCertificateStudent(certificate.studentId);
  return certificate;
};