const Trainer = require('../../models/Trainer');
const ApiError = require('../../shared/ApiError');

exports.createTrainer = async (userId, data) => {
  const { expertise, bio, experienceYears, linkedin, institute } = data;
  return Trainer.create({ user: userId, expertise, bio, experienceYears, linkedin, institute });
};

exports.getMyTrainerProfile = async (userId) => Trainer.findOneAndUpdate(
  { user: userId },
  { $setOnInsert: { user: userId } },
  { new: true, upsert: true, runValidators: true }
).populate('assignedBatches');

exports.updateTrainerProfile = async (userId, data) => {
  const { expertise, bio, experienceYears, linkedin, institute } = data;
  const update = {};
  if (expertise !== undefined) update.expertise = expertise;
  if (bio !== undefined) update.bio = bio;
  if (experienceYears !== undefined) update.experienceYears = experienceYears;
  if (linkedin !== undefined) update.linkedin = linkedin;
  if (institute !== undefined) update.institute = institute;
  const trainer = await Trainer.findOneAndUpdate({ user: userId }, { $set: update }, {
    new: true,
    runValidators: true,
  });
  if (!trainer) throw ApiError.notFound('Trainer profile not found');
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