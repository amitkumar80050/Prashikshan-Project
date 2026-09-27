const catchAsync = require('../../shared/catchAsync');
const apiResponse = require('../../shared/apiResponse');
const certificateService = require('./certificate.service');

exports.issueCertificate = catchAsync(async (req, res) => {
  const cert = await certificateService.issueCertificate(req.body);
  apiResponse(res, 201, cert, 'Certificate issued');
});

exports.getWallet = catchAsync(async (req, res) => {
  const Student = require('../../models/Student');
  const student = await Student.findOne({ user: req.user._id });
  const certs = await certificateService.getWallet(student._id);
  apiResponse(res, 200, certs);
});

exports.getWalletForStudent = catchAsync(async (req, res) => {
  const certs = await certificateService.getWallet(req.params.studentId);
  apiResponse(res, 200, certs);
});

exports.getCertificateById = catchAsync(async (req, res) => {
  const cert = await certificateService.getCertificateById(req.params.id);
  apiResponse(res, 200, cert);
});

exports.verifyCertificate = catchAsync(async (req, res) => {
  const result = await certificateService.verifyCertificate(req.params.certificateNumber);
  apiResponse(res, 200, result);
});

exports.revokeCertificate = catchAsync(async (req, res) => {
  const cert = await certificateService.revokeCertificate(req.params.id, req.body.reason);
  apiResponse(res, 200, cert, 'Certificate revoked');
});

exports.downloadPdf = catchAsync(async (req, res) => {
  await certificateService.streamCertificatePdf(req.params.id, res);
});