const Assessment = require('../../models/Assessment');
const AssessmentSubmission = require('../../models/AssessmentSubmission');
const Batch = require('../../models/Batch');
const Course = require('../../models/Course');
const Student = require('../../models/Student');
const ApiError = require('../../shared/ApiError');
const progressTracker = require('../../utils/progressTracker');

exports.createAssessment = async (payload, trainerId) => {
  const course = await Course.findOne({ _id: payload.courseId, trainerId });
  if (!course) throw ApiError.notFound('Course not found');
  if (payload.questions.some((question) =>
    question.correctOptionIndex >= question.options.length ||
    question.options.some((option) => !option.trim()) ||
    (question.marks !== undefined && (!Number.isFinite(Number(question.marks)) || Number(question.marks) <= 0))
  )) {
    throw ApiError.badRequest('Each question needs valid options, a valid correct answer, and positive marks');
  }
  return Assessment.create(payload);
};

exports.listForCourse = async (courseId, user) => {
  const courseFilter = user.role === 'trainer'
    ? { _id: courseId, trainerId: user.id }
    : { _id: courseId, status: 'published' };
  if (!(await Course.exists(courseFilter))) throw ApiError.notFound('Course not found');
  const filter = { courseId };
  if (user.role !== 'trainer') filter.status = 'published';
  if (user.role === 'student') {
    const student = await Student.findOne({ user: user._id }).select('_id');
    if (!student || !(await Batch.exists({ courseId, studentIds: student._id }))) {
      throw ApiError.notFound('Course not found');
    }
  }
  const assessments = await Assessment.find(filter).sort('-createdAt');
  if (user.role === 'trainer') return assessments;
  return assessments.map((assessment) => ({
    ...assessment.toObject(),
    questions: assessment.questions.map((question) => ({
      _id: question._id,
      text: question.text,
      options: question.options,
      marks: question.marks,
    })),
  }));
};

exports.getAssessmentForAttempt = async (assessmentId, studentId) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment || assessment.status !== 'published') throw ApiError.notFound('Assessment not found');
  const enrolled = await Batch.exists({ courseId: assessment.courseId, studentIds: studentId });
  if (!enrolled) {
    throw ApiError.notFound('Assessment not found');
  }
  // Strip correct answers before sending to a student taking the test.
  return {
    ...assessment.toObject(),
    questions: assessment.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options, marks: q.marks })),
  };
};

exports.submitAssessment = async (assessmentId, studentId, answers) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment || assessment.status !== 'published') throw ApiError.notFound('Assessment not found');
  const enrolledBatch = await Batch.findOne({ courseId: assessment.courseId, studentIds: studentId });
  if (!enrolledBatch) {
    throw ApiError.forbidden('You must be enrolled in this course to submit');
  }
  const questionIds = new Set(assessment.questions.map((question) => question._id.toString()));
  if (new Set(answers.map((answer) => answer.questionId)).size !== answers.length ||
    answers.some((answer) => !questionIds.has(answer.questionId))) {
    throw ApiError.badRequest('Answers must contain unique questions from this assessment');
  }
  if (answers.some((answer) => {
    const question = assessment.questions.id(answer.questionId);
    return !question || Number(answer.selectedOptionIndex) >= question.options.length;
  })) {
    throw ApiError.badRequest('Selected answer is not valid for this question');
  }

  const attemptCount = await AssessmentSubmission.countDocuments({ assessmentId, studentId });
  if (attemptCount >= assessment.maxAttempts) {
    throw ApiError.badRequest('Maximum attempts reached for this assessment');
  }

  let marksObtained = 0;
  const totalMarks = assessment.questions.reduce((sum, q) => sum + q.marks, 0);

  assessment.questions.forEach((question) => {
    const answer = answers.find((a) => a.questionId.toString() === question._id.toString());
    if (answer && Number(answer.selectedOptionIndex) === question.correctOptionIndex) {
      marksObtained += question.marks;
    }
  });

  const score = totalMarks ? Math.round((marksObtained / totalMarks) * 100) : 0;
  const passed = score >= assessment.passingScore;

  const submission = await AssessmentSubmission.create({
    assessmentId,
    studentId,
    attemptNumber: attemptCount + 1,
    answers,
    score,
    marksObtained,
    passed,
    submittedAt: new Date(),
  });

  if (passed) {
    await progressTracker.recordAssessmentPass(studentId, assessment.courseId, assessmentId, enrolledBatch._id);
  }

  return submission;
};

exports.getSubmissionsForAssessment = async (assessmentId, user) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment || !(await Course.exists({ _id: assessment.courseId, trainerId: user.id }))) {
    throw ApiError.notFound('Assessment not found');
  }
  return AssessmentSubmission.find({ assessmentId })
    .populate({ path: 'studentId', select: 'user enrollmentNumber', populate: { path: 'user', select: 'firstName lastName' } })
    .sort('-submittedAt')
    .lean();
};

exports.getStudentAttempts = (assessmentId, studentId) =>
  AssessmentSubmission.find({ assessmentId, studentId }).sort('attemptNumber');