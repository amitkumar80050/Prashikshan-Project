const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const trainingCertificateService = require('./trainingCertificate.service');
const { getStudentProfileId } = require('../../utils/studentProfile');

exports.listMine = catchAsync(async (req, res) => {
  const studentId = await getStudentProfileId(req.user._id);
  const certificates = await trainingCertificateService.listForStudent(studentId);
  sendSuccess(res, { message: 'Your certificates', data: certificates });
});

exports.verify = catchAsync(async (req, res) => {
  const certificate = await trainingCertificateService.verifyByCertificateNumber(req.params.certificateNumber);
  if (!certificate) {
    // A lookup with no match is an expected verification result. Returning a
    // normal response lets verification screens show their "not found" state
    // without treating a user-entered certificate number as a failed request.
    return sendSuccess(res, { message: 'No certificate found with this number', data: null });
  }
  sendSuccess(res, { message: 'Certificate verified', data: certificate });
});

exports.listForCourse = catchAsync(async (req, res) => {
  const certificates = await trainingCertificateService.listForCourse(req.params.courseId, req.user.id);
  sendSuccess(res, { message: 'Course certificates', data: certificates });
});
