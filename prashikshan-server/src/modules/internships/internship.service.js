const Internship = require('../../models/Internship');
const ApiError = require('../../shared/ApiError');

function assertOwnsPosting(actor, internship) {
  if (actor.role === 'super_admin') return;
  if (String(internship.postedBy) === String(actor.id)) return;
  throw ApiError.forbidden('You do not have access to this posting');
}

exports.createInternship = async (companyId, payload, actor) => {
  return Internship.create({ ...payload, company: companyId, postedBy: actor.id });
};

exports.updateInternship = async (id, updates, actor) => {
  const internship = await Internship.findById(id);
  if (!internship) throw ApiError.notFound('Internship not found');
  assertOwnsPosting(actor, internship);

  const allowed = [
    'title', 'description', 'department', 'duration', 'stipend', 'location',
    'skillsRequired', 'eligibility', 'openings', 'applicationDeadline', 'startDate', 'isPPO',
  ];
  allowed.forEach((field) => {
    if (updates[field] !== undefined) internship[field] = updates[field];
  });

  await internship.save();
  return internship;
};

exports.publish = async (id, actor) => {
  const internship = await Internship.findById(id);
  if (!internship) throw ApiError.notFound('Internship not found');
  assertOwnsPosting(actor, internship);

  internship.status = 'published';
  await internship.save();
  return internship;
};

exports.close = async (id, actor) => {
  const internship = await Internship.findById(id);
  if (!internship) throw ApiError.notFound('Internship not found');
  assertOwnsPosting(actor, internship);

  internship.status = 'closed';
  await internship.save();
  return internship;
};

exports.getById = async (id) => {
  const internship = await Internship.findById(id).populate('company', 'name industry logo isVerified');
  if (!internship) throw ApiError.notFound('Internship not found');
  return internship;
};

exports.listInternships = async ({ page = 1, limit = 20, search, location, minCgpa, skills, company, status = 'published' }) => {
  const query = {};
  if (status) query.status = status;
  if (company) query.company = company;
  if (location) query['location.mode'] = location;
  if (minCgpa) query['eligibility.minCgpa'] = { $lte: Number(minCgpa) };
  if (skills) query.skillsRequired = { $in: skills.split(',') };
  if (search) query.title = new RegExp(search, 'i');

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const [internships, total] = await Promise.all([
    Internship.find(query)
      .populate('company', 'name industry isVerified')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Internship.countDocuments(query),
  ]);

  return { internships, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};

exports.deletePosting = async (id, actor) => {
  const internship = await Internship.findById(id);
  if (!internship) throw ApiError.notFound('Internship not found');
  assertOwnsPosting(actor, internship);
  if (internship.applicantCount > 0) {
    throw ApiError.conflict('Cannot delete a posting that already has applicants. Archive it instead.');
  }
  await internship.deleteOne();
};