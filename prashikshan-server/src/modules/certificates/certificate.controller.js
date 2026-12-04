const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const certificateService = require('./certificate.service');

exports.issueCertificate = catchAsync(async (req, res) => {
  const cert = await certificateService.issueCertificate(req.body, req.user);
  sendSuccess(res, {
    statusCode: 201,
    data: cert,
    message: 'Certificate successfully generated and issued',
  });
});

exports.getWallet = catchAsync(async (req, res) => {
  const certs = await certificateService.getWallet(req.user._id, req.query);
  sendSuccess(res, { statusCode: 200, data: certs });
});

exports.getIssuedCertificates = catchAsync(async (req, res) => {
  const certs = await certificateService.getIssuedCertificates(req.user._id, {
    ...req.query,
    role: req.user.role,
  });
  sendSuccess(res, { statusCode: 200, data: certs });
});

exports.getStats = catchAsync(async (req, res) => {
  const stats = await certificateService.getStats(req.user._id, req.user.role);
  sendSuccess(res, { statusCode: 200, data: stats });
});

exports.getWalletForStudent = catchAsync(async (req, res) => {
  const certs = await certificateService.getWallet(req.params.studentId, req.query);
  sendSuccess(res, { statusCode: 200, data: certs });
});

exports.getCertificateById = catchAsync(async (req, res) => {
  const cert = await certificateService.getCertificateById(req.params.id);
  sendSuccess(res, { statusCode: 200, data: cert });
});

exports.verifyCertificate = catchAsync(async (req, res) => {
  const result = await certificateService.verifyCertificate(req.params.certificateNumber);
  sendSuccess(res, { statusCode: 200, data: result });
});

exports.revokeCertificate = catchAsync(async (req, res) => {
  const cert = await certificateService.revokeCertificate(req.params.id, req.body.reason, req.user);
  sendSuccess(res, {
    statusCode: 200,
    data: cert,
    message: 'Certificate revoked successfully',
  });
});

exports.downloadPdf = catchAsync(async (req, res) => {
  await certificateService.streamCertificatePdf(req.params.id, res);
});