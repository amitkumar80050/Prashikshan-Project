const Trainer = require('../../models/Trainer');
const ApiError = require('../../shared/ApiError');

exports.createTrainer = async (userId, data) => Trainer.create({ ...data, user: userId });

exports.getMyTrainerProfile = async (userId) => {
  const trainer = await Trainer.findOne({ user: userId }).populate('assignedBatches');
  if (!trainer) throw new ApiError(404, 'Trainer profile not found');
  return trainer;
};

exports.updateTrainerProfile = async (userId, data) => {
  const trainer = await Trainer.findOneAndUpdate({ user: userId }, { $set: data }, {
    new: true,
    runValidators: true,
  });
  if (!trainer) throw new ApiError(404, 'Trainer profile not found');
  return trainer;
};

exports.getAllTrainers = async ({ page = 1, limit = 10, expertise }) => {
  const query = { isActive: true };
  if (expertise) query.expertise = { $in: expertise.split(',') };

  const trainers = await Trainer.find(query)
    .populate('user', 'name email')
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .sort({ rating: -1 });

  const total = await Trainer.countDocuments(query);
  return { trainers, total, page: Number(page) };
};