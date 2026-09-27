const Assessment = require('../../models/Assessment');
const AssessmentSubmission = require('../../models/AssessmentSubmission');
const ApiError = require('../../shared/ApiError');
const progressTracker = require('../../utils/progressTracker');

exports.createAssessment = (payload) => Assessment.create(payload);

exports.listForCourse = (courseId) => Assessment.find({ courseId, status: 'published' });

exports.getAssessmentForAttempt = async (assessmentId) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) throw ApiError.notFound('Assessment not found');
  // Strip correct answers before sending to a student taking the test.
  return {
    ...assessment.toObject(),
    questions: assessment.questions.map((q) => ({ _id: q._id, text: q.text, options: q.options, marks: q.marks })),
  };
};

exports.submitAssessment = async (assessmentId, studentId, answers, courseId, batchId) => {
  const assessment = await Assessment.findById(assessmentId);
  if (!assessment) throw ApiError.notFound('Assessment not found');

  const attemptCount = await AssessmentSubmission.countDocuments({ assessmentId, studentId });
  if (attemptCount >= assessment.maxAttempts) {
    throw ApiError.badRequest('Maximum attempts reached for this assessment');
  }

  let marksObtained = 0;
  const totalMarks = assessment.questions.reduce((sum, q) => sum + q.marks, 0);

  assessment.questions.forEach((question) => {
    const answer = answers.find((a) => a.questionId === question._id.toString());
    if (answer && answer.selectedOptionIndex === question.correctOptionIndex) {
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
    await progressTracker.recordAssessmentPass(studentId, courseId || assessment.courseId, assessmentId, batchId);
  }

  return submission;
};

exports.getSubmissionsForAssessment = (assessmentId) =>
  AssessmentSubmission.find({ assessmentId }).populate('studentId', 'userId rollNumber');

exports.getStudentAttempts = (assessmentId, studentId) =>
  AssessmentSubmission.find({ assessmentId, studentId }).sort('attemptNumber');