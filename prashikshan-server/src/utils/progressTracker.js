const CourseProgress = require('../models/CourseProgress');
const Course = require('../models/Course');
const trainingCertificateService = require('../modules/training-certificates/trainingCertificate.service');

/**
 * Central place that recalculates percentComplete and auto-issues a
 * completion certificate at 100%. Called from video-watch, assessment-pass,
 * and assignment-submit flows so progress logic lives in exactly one place.
 */
async function getOrCreateProgress(studentId, courseId, batchId) {
  let progress = await CourseProgress.findOne({ studentId, courseId });
  if (!progress) {
    progress = await CourseProgress.create({ studentId, courseId, batchId });
  }
  return progress;
}

async function recalculate(progress) {
  const course = await Course.findById(progress.courseId);
  if (!course || !course.totalVideoCount) {
    progress.percentComplete = 0;
  } else {
    progress.percentComplete = Math.round((progress.completedVideoIds.length / course.totalVideoCount) * 100);
  }

  progress.lastAccessedAt = new Date();

  if (progress.percentComplete >= 100 && !progress.completedAt) {
    progress.completedAt = new Date();
    await progress.save();
    await trainingCertificateService.issueForCompletion(progress.studentId, progress.courseId, progress.batchId);
    return progress;
  }

  await progress.save();
  return progress;
}

exports.markVideoWatched = async (studentId, courseId, videoId, batchId) => {
  const progress = await getOrCreateProgress(studentId, courseId, batchId);
  const alreadyWatched = progress.completedVideoIds.some((id) => id.toString() === videoId);
  if (!alreadyWatched) progress.completedVideoIds.push(videoId);
  return recalculate(progress);
};

exports.recordAssessmentPass = async (studentId, courseId, assessmentId, batchId) => {
  const progress = await getOrCreateProgress(studentId, courseId, batchId);
  const already = progress.assessmentsPassed.some((id) => id.toString() === assessmentId);
  if (!already) progress.assessmentsPassed.push(assessmentId);
  return recalculate(progress);
};

exports.recordAssignmentSubmission = async (studentId, courseId, assignmentId, batchId) => {
  const progress = await getOrCreateProgress(studentId, courseId, batchId);
  const already = progress.assignmentsSubmitted.some((id) => id.toString() === assignmentId);
  if (!already) progress.assignmentsSubmitted.push(assignmentId);
  return recalculate(progress);
};

exports.getProgress = (studentId, courseId) => CourseProgress.findOne({ studentId, courseId });