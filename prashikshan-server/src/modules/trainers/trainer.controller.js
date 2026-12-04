const catchAsync = require('../../shared/catchAsync');
const { sendSuccess } = require('../../shared/apiResponse');
const trainerService = require('./trainer.service');

exports.createTrainer = catchAsync(async (req, res) => {
  const trainer = await trainerService.createTrainer(req.user._id, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Trainer profile created', data: trainer });
});

exports.getMyTrainerProfile = catchAsync(async (req, res) => {
  const trainer = await trainerService.getMyTrainerProfile(req.user._id);
  sendSuccess(res, { data: trainer });
});

exports.updateTrainerProfile = catchAsync(async (req, res) => {
  const trainer = await trainerService.updateTrainerProfile(req.user._id, req.body);
  sendSuccess(res, { message: 'Trainer profile updated', data: trainer });
});

exports.getAllTrainers = catchAsync(async (req, res) => {
  const data = await trainerService.getAllTrainers(req.query);
  sendSuccess(res, { data });
});