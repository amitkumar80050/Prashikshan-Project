const catchAsync = require('../../shared/catchAsync');
const apiResponse = require('../../shared/apiResponse');
const trainerService = require('./trainer.service');

exports.createTrainer = catchAsync(async (req, res) => {
  const trainer = await trainerService.createTrainer(req.user._id, req.body);
  apiResponse(res, 201, trainer, 'Trainer profile created');
});

exports.getMyTrainerProfile = catchAsync(async (req, res) => {
  const trainer = await trainerService.getMyTrainerProfile(req.user._id);
  apiResponse(res, 200, trainer);
});

exports.updateTrainerProfile = catchAsync(async (req, res) => {
  const trainer = await trainerService.updateTrainerProfile(req.user._id, req.body);
  apiResponse(res, 200, trainer, 'Trainer profile updated');
});

exports.getAllTrainers = catchAsync(async (req, res) => {
  const data = await trainerService.getAllTrainers(req.query);
  apiResponse(res, 200, data);
});