const Internship = require('../../models/Internship');
const College = require('../../models/College');
const Company = require('../../models/Company');
const ForumThread = require('../../models/ForumThread');
const User = require('../../models/User');

/**
 * Global search across the entities users most commonly look for.
 * Each sub-search is capped and run in parallel; results are grouped
 * by type rather than merged into one flat list, since the UI renders
 * them as separate labeled sections (like most enterprise search UIs).
 */
exports.globalSearch = async (query, actor) => {
  const regex = new RegExp(query, 'i');
  const RESULT_LIMIT = 5;

  const [internships, colleges, companies, threads, mentors] = await Promise.all([
    Internship.find({ status: 'published', title: regex })
      .select('title company location duration')
      .populate('company', 'name')
      .limit(RESULT_LIMIT),

    College.find({ isVerified: true, name: regex })
      .select('name code university')
      .limit(RESULT_LIMIT),

    Company.find({ isVerified: true, name: regex })
      .select('name industry')
      .limit(RESULT_LIMIT),

    ForumThread.find({ title: regex })
      .select('title category postCount')
      .limit(RESULT_LIMIT),

    User.find({ role: 'mentor', isActive: true, $or: [{ firstName: regex }, { lastName: regex }] })
      .select('firstName lastName profile.avatar')
      .limit(RESULT_LIMIT),
  ]);

  return {
    internships: internships.map((i) => ({ id: i._id, type: 'internship', title: i.title, subtitle: i.company?.name, meta: i.location })),
    colleges: colleges.map((c) => ({ id: c._id, type: 'college', title: c.name, subtitle: c.university })),
    companies: companies.map((c) => ({ id: c._id, type: 'company', title: c.name, subtitle: c.industry })),
    forumThreads: threads.map((t) => ({ id: t._id, type: 'forum_thread', title: t.title, subtitle: `${t.postCount} replies` })),
    mentors: mentors.map((m) => ({ id: m._id, type: 'mentor', title: `${m.firstName} ${m.lastName}`, avatar: m.profile?.avatar })),
    totalResults: internships.length + colleges.length + companies.length + threads.length + mentors.length,
  };
};

/**
 * Advanced filtered search — scoped to one entity type, with full
 * filter/sort/pagination support (as opposed to globalSearch's
 * cross-type quick-preview results).
 */
exports.advancedSearch = async (type, { q, page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc', ...filters }) => {
  const modelMap = { internships: Internship, colleges: College, companies: Company, forums: ForumThread };
  const Model = modelMap[type];
  if (!Model) return { results: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };

  const query = {};
  if (q) query.$or = [{ title: new RegExp(q, 'i') }, { name: new RegExp(q, 'i') }];

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== '') query[key] = value;
  });

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [results, total] = await Promise.all([
    Model.find(query).sort(sort).skip((pageNum - 1) * limitNum).limit(limitNum),
    Model.countDocuments(query),
  ]);

  return { results, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } };
};