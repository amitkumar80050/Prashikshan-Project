const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const trainingCertificateService = require('./trainingCertificate.service');

exports.listMine = catchAsync(async (req, res) => {
  const certificates = await trainingCertificateService.listForStudent(req.user.studentProfileId);
  sendSuccess(res, { message: 'Your certificates', data: certificates });
});

exports.verify = catchAsync(async (req, res) => {
  const certificate = await trainingCertificateService.verifyByCertificateNumber(req.params.certificateNumber);
  if (!certificate) {
    return sendSuccess(res, { statusCode: 404, message: 'No certificate found with this number', data: null });
  }
  sendSuccess(res, { message: 'Certificate verified', data: certificate });
});