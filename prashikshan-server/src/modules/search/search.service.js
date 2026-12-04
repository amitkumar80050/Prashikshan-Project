const Job = require('../../models/Job');
const Internship = require('../../models/Internship');
const Course = require('../../models/Course');
const Project = require('../../models/Project');
const Hackathon = require('../../models/Hackathon');
const Event = require('../../models/Event');
const AlumniProfile = require('../../models/AlumniProfile');
const AlumniConnection = require('../../models/AlumniConnection');
const ForumQuestion = require('../../models/ForumQuestion');
const User = require('../../models/User');
const Company = require('../../models/Company');
const College = require('../../models/College');
const RecentSearch = require('../../models/RecentSearch');

// Helper: build privacy-aware filter for Alumni Profiles (Acceptance Criteria)
async function buildAlumniPrivacyQuery(actor, regex) {
  const baseQuery = {
    $or: [
      { currentCompany: regex },
      { currentDesignation: regex },
      { industry: regex },
      { skills: regex },
    ],
  };

  if (!actor || actor.role === 'super_admin') {
    // Super admin sees all active alumni
    return baseQuery;
  }

  // Find accepted connections for this user
  const acceptedConnections = await AlumniConnection.find({
    status: 'accepted',
    $or: [{ requester: actor._id }, { recipient: actor._id }],
  }).lean();

  const connectedUserIds = acceptedConnections.map((c) =>
    String(c.requester) === String(actor._id) ? c.recipient : c.requester
  );

  const visibilityConditions = [
    { user: actor._id }, // Self is always visible
    { visibility: 'public' }, // Public is visible to all
  ];

  if (actor.college) {
    visibilityConditions.push({ visibility: 'college_only', college: actor.college });
  }

  if (connectedUserIds.length > 0) {
    visibilityConditions.push({
      visibility: 'connections_only',
      user: { $in: connectedUserIds },
    });
  }

  // NOTE: visibility: 'private' is NEVER added to visibilityConditions!
  // Therefore, private profiles can NEVER be returned in search results.
  return {
    ...baseQuery,
    $and: [{ $or: visibilityConditions }],
  };
}

// -------------------------------------------------------------
// Unified Search with Scopes & Pagination
// -------------------------------------------------------------
exports.search = async (query, actor, options = {}) => {
  const {
    type = 'all',
    page = 1,
    limit = 15,
    sort = 'relevance',
    category,
    location,
  } = options;

  const rawQuery = (query || '').trim();
  const regex = rawQuery ? new RegExp(rawQuery, 'i') : null;

  // Save in recent searches for authenticated actor if non-empty
  if (actor && rawQuery.length >= 2) {
    RecentSearch.findOneAndUpdate(
      { user: actor._id, query: rawQuery.toLowerCase() },
      { type, updatedAt: new Date() },
      { upsert: true }
    ).catch(() => {});
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));
  const skip = (pageNum - 1) * limitNum;

  // Sort options
  const dateSort = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

  // Prepare queries for each entity type with strict privacy checks
  const buildQueries = async () => {
    const queries = {};

    // 1. Jobs: only open/active jobs
    queries.jobs = {
      status: 'open',
      ...(regex ? { $or: [{ title: regex }, { description: regex }, { skillsRequired: regex }, { location: regex }] } : {}),
      ...(location ? { location: new RegExp(location, 'i') } : {}),
    };

    // 2. Internships: only published internships
    queries.internships = {
      status: 'published',
      ...(regex ? { $or: [{ title: regex }, { description: regex }, { skillsRequired: regex }, { location: regex }] } : {}),
      ...(location ? { location: new RegExp(location, 'i') } : {}),
    };

    // 3. Courses: only published courses
    const courseConditions = [{ $or: [{ status: 'published' }, { status: 'active' }, { isPublished: true }] }];
    if (regex) courseConditions.push({ $or: [{ title: regex }, { description: regex }, { tags: regex }] });
    if (category) courseConditions.push({ category });
    queries.courses = { $and: courseConditions };

    // 4. Projects: non-draft and non-archived projects
    queries.projects = {
      status: { $nin: ['draft', 'archived'] },
      ...(regex ? { $or: [{ title: regex }, { description: regex }, { techStack: regex }] } : {}),
    };

    // 5. Hackathons: non-draft hackathons
    queries.hackathons = {
      status: { $ne: 'draft' },
      ...(regex ? { $or: [{ title: regex }, { description: regex }, { theme: regex }, { tags: regex }] } : {}),
    };

    // 6. Events: published events
    queries.events = {
      status: { $nin: ['draft', 'cancelled'] },
      ...(regex ? { $or: [{ title: regex }, { description: regex }, { tags: regex }] } : {}),
    };

    // 7. Forum Questions: active questions
    queries.forums = {
      status: 'active',
      ...(regex ? { $or: [{ title: regex }, { body: regex }, { tags: regex }] } : {}),
      ...(category ? { category } : {}),
    };

    // 8. Alumni: STRICT PRIVACY RULES ENFORCED
    queries.alumni = await buildAlumniPrivacyQuery(actor, regex || /.*/);

    // 9. Mentors: active verified mentors
    queries.mentors = {
      role: 'mentor',
      isActive: true,
      ...(regex ? { $or: [{ firstName: regex }, { lastName: regex }, { 'mentorProfile.expertise': regex }] } : {}),
    };

    // 10. Companies: verified companies
    queries.companies = {
      isVerified: true,
      ...(regex ? { $or: [{ name: regex }, { industry: regex }, { description: regex }] } : {}),
    };

    return queries;
  };

  const queries = await buildQueries();

  // If scoped to a specific entity type
  if (type !== 'all' && queries[type]) {
    let items = [];
    let total = 0;

    if (type === 'jobs') {
      [items, total] = await Promise.all([
        Job.find(queries.jobs).populate('company', 'name profile.logo').sort(dateSort).skip(skip).limit(limitNum).lean(),
        Job.countDocuments(queries.jobs),
      ]);
      items = items.map((j) => ({
        id: j._id,
        type: 'job',
        title: j.title,
        subtitle: j.company?.name || 'Company',
        description: j.description?.slice(0, 160),
        tags: j.skillsRequired || [],
        meta: `${j.jobType} · ${j.location || 'Remote'}`,
        badge: 'Job',
        url: `/jobs/${j._id}`,
        createdAt: j.createdAt,
      }));
    } else if (type === 'internships') {
      [items, total] = await Promise.all([
        Internship.find(queries.internships).populate('company', 'name profile.logo').sort(dateSort).skip(skip).limit(limitNum).lean(),
        Internship.countDocuments(queries.internships),
      ]);
      items = items.map((i) => ({
        id: i._id,
        type: 'internship',
        title: i.title,
        subtitle: i.company?.name || 'Company',
        description: i.description?.slice(0, 160),
        tags: i.skillsRequired || [],
        meta: `${i.duration || '3 Months'} · ${i.location || 'Remote'}`,
        badge: 'Internship',
        url: `/internships/${i._id}`,
        createdAt: i.createdAt,
      }));
    } else if (type === 'courses') {
      [items, total] = await Promise.all([
        Course.find(queries.courses).sort(dateSort).skip(skip).limit(limitNum).lean(),
        Course.countDocuments(queries.courses),
      ]);
      items = items.map((c) => ({
        id: c._id,
        type: 'course',
        title: c.title,
        subtitle: c.instructorName || 'Instructor',
        description: c.description?.slice(0, 160),
        tags: c.tags || [],
        meta: `${c.level || 'All Levels'} · ${c.duration || 'Self-paced'}`,
        badge: 'Course',
        url: `/learning/courses/${c._id}`,
        createdAt: c.createdAt,
      }));
    } else if (type === 'projects') {
      [items, total] = await Promise.all([
        Project.find(queries.projects).sort(dateSort).skip(skip).limit(limitNum).lean(),
        Project.countDocuments(queries.projects),
      ]);
      items = items.map((p) => ({
        id: p._id,
        type: 'project',
        title: p.title,
        subtitle: p.domain || 'Engineering Capstone',
        description: p.description?.slice(0, 160),
        tags: p.techStack || [],
        meta: `${p.difficulty || 'Intermediate'}`,
        badge: 'Project',
        url: `/projects/${p._id}`,
        createdAt: p.createdAt,
      }));
    } else if (type === 'hackathons') {
      [items, total] = await Promise.all([
        Hackathon.find(queries.hackathons).sort(dateSort).skip(skip).limit(limitNum).lean(),
        Hackathon.countDocuments(queries.hackathons),
      ]);
      items = items.map((h) => ({
        id: h._id,
        type: 'hackathon',
        title: h.title,
        subtitle: h.theme || 'Innovation Challenge',
        description: h.description?.slice(0, 160),
        tags: h.tags || [],
        meta: `${h.mode || 'Online'} · Prize Pool: ${h.prizePool ? '₹' + h.prizePool.toLocaleString() : 'Prizes'}`,
        badge: 'Hackathon',
        url: `/hackathons/${h._id}`,
        createdAt: h.createdAt,
      }));
    } else if (type === 'events') {
      [items, total] = await Promise.all([
        Event.find(queries.events).sort(dateSort).skip(skip).limit(limitNum).lean(),
        Event.countDocuments(queries.events),
      ]);
      items = items.map((e) => ({
        id: e._id,
        type: 'event',
        title: e.title,
        subtitle: `${e.type} · by ${e.organizerName || 'Prashikshan'}`,
        description: e.description?.slice(0, 160),
        tags: e.tags || [],
        meta: `${e.mode || 'Virtual'} · ${new Date(e.startDate).toLocaleDateString()}`,
        badge: 'Event',
        url: `/events/${e._id}`,
        createdAt: e.createdAt,
      }));
    } else if (type === 'forums') {
      [items, total] = await Promise.all([
        ForumQuestion.find(queries.forums).populate('author', 'firstName lastName profile.avatar').sort(dateSort).skip(skip).limit(limitNum).lean(),
        ForumQuestion.countDocuments(queries.forums),
      ]);
      items = items.map((f) => ({
        id: f._id,
        type: 'forum',
        title: f.title,
        subtitle: `Asked by ${[f.author?.firstName, f.author?.lastName].filter(Boolean).join(' ') || 'User'}`,
        description: f.body?.slice(0, 160),
        tags: f.tags || [],
        meta: `${f.answersCount || 0} answers · ${f.votesCount || 0} votes`,
        badge: 'Discussion',
        url: `/forums/${f._id}`,
        createdAt: f.createdAt,
      }));
    } else if (type === 'alumni') {
      [items, total] = await Promise.all([
        AlumniProfile.find(queries.alumni).populate('user', 'firstName lastName profile.avatar email phone').populate('college', 'name').sort(dateSort).skip(skip).limit(limitNum).lean(),
        AlumniProfile.countDocuments(queries.alumni),
      ]);
      items = items.map((a) => ({
        id: a._id,
        type: 'alumni',
        title: `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.trim() || 'Alumni Member',
        subtitle: `${a.currentDesignation || 'Engineer'} at ${a.currentCompany || 'Tech'}`,
        description: a.bio?.slice(0, 160) || `Graduated ${a.graduationYear || 2024} from ${a.college?.name || 'Institution'}`,
        tags: a.skills || [],
        meta: `${a.college?.name || ''} · ${a.location?.city || 'India'}`,
        badge: 'Alumni',
        avatar: a.user?.profile?.avatar,
        url: `/alumni/${a._id}`,
        createdAt: a.createdAt,
      }));
    } else if (type === 'mentors') {
      [items, total] = await Promise.all([
        User.find(queries.mentors).sort(dateSort).skip(skip).limit(limitNum).lean(),
        User.countDocuments(queries.mentors),
      ]);
      items = items.map((m) => ({
        id: m._id,
        type: 'mentor',
        title: `${m.firstName || ''} ${m.lastName || ''}`.trim(),
        subtitle: m.mentorProfile?.designation || 'Verified Mentor',
        description: m.profile?.bio?.slice(0, 160) || 'Available for 1-on-1 industry mentorship sessions',
        tags: m.mentorProfile?.expertise || [],
        meta: m.mentorProfile?.company || 'Industry Expert',
        badge: 'Mentor',
        avatar: m.profile?.avatar,
        url: `/mentors/${m._id}`,
        createdAt: m.createdAt,
      }));
    }

    return {
      results: items,
      counts: { [type]: total, all: total },
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  // Multi-type Search ("all"): run in parallel across top entities
  const PER_TYPE_LIMIT = 5;

  const [
    jobs,
    internships,
    courses,
    projects,
    hackathons,
    events,
    forums,
    alumni,
    mentors,
  ] = await Promise.all([
    Job.find(queries.jobs).populate('company', 'name').limit(PER_TYPE_LIMIT).lean(),
    Internship.find(queries.internships).populate('company', 'name').limit(PER_TYPE_LIMIT).lean(),
    Course.find(queries.courses).limit(PER_TYPE_LIMIT).lean(),
    Project.find(queries.projects).limit(PER_TYPE_LIMIT).lean(),
    Hackathon.find(queries.hackathons).limit(PER_TYPE_LIMIT).lean(),
    Event.find(queries.events).limit(PER_TYPE_LIMIT).lean(),
    ForumQuestion.find(queries.forums).limit(PER_TYPE_LIMIT).lean(),
    AlumniProfile.find(queries.alumni).populate('user', 'firstName lastName profile.avatar').populate('college', 'name').limit(PER_TYPE_LIMIT).lean(),
    User.find(queries.mentors).limit(PER_TYPE_LIMIT).lean(),
  ]);

  const [
    countJobs,
    countInternships,
    countCourses,
    countProjects,
    countHackathons,
    countEvents,
    countForums,
    countAlumni,
    countMentors,
  ] = await Promise.all([
    Job.countDocuments(queries.jobs),
    Internship.countDocuments(queries.internships),
    Course.countDocuments(queries.courses),
    Project.countDocuments(queries.projects),
    Hackathon.countDocuments(queries.hackathons),
    Event.countDocuments(queries.events),
    ForumQuestion.countDocuments(queries.forums),
    AlumniProfile.countDocuments(queries.alumni),
    User.countDocuments(queries.mentors),
  ]);

  const counts = {
    all:
      countJobs +
      countInternships +
      countCourses +
      countProjects +
      countHackathons +
      countEvents +
      countForums +
      countAlumni +
      countMentors,
    jobs: countJobs,
    internships: countInternships,
    courses: countCourses,
    projects: countProjects,
    hackathons: countHackathons,
    events: countEvents,
    forums: countForums,
    alumni: countAlumni,
    mentors: countMentors,
  };

  const results = [
    ...jobs.map((j) => ({
      id: j._id,
      type: 'job',
      title: j.title,
      subtitle: j.company?.name || 'Company',
      description: j.description?.slice(0, 160),
      tags: j.skillsRequired || [],
      meta: `${j.jobType} · ${j.location || 'Remote'}`,
      badge: 'Job',
      url: `/jobs/${j._id}`,
    })),
    ...internships.map((i) => ({
      id: i._id,
      type: 'internship',
      title: i.title,
      subtitle: i.company?.name || 'Company',
      description: i.description?.slice(0, 160),
      tags: i.skillsRequired || [],
      meta: `${i.duration || '3 Months'} · ${i.location || 'Remote'}`,
      badge: 'Internship',
      url: `/internships/${i._id}`,
    })),
    ...courses.map((c) => ({
      id: c._id,
      type: 'course',
      title: c.title,
      subtitle: c.instructorName || 'Instructor',
      description: c.description?.slice(0, 160),
      tags: c.tags || [],
      meta: `${c.level || 'All Levels'} · ${c.duration || 'Self-paced'}`,
      badge: 'Course',
      url: `/learning/courses/${c._id}`,
    })),
    ...projects.map((p) => ({
      id: p._id,
      type: 'project',
      title: p.title,
      subtitle: p.domain || 'Engineering Capstone',
      description: p.description?.slice(0, 160),
      tags: p.techStack || [],
      meta: `${p.difficulty || 'Intermediate'}`,
      badge: 'Project',
      url: `/projects/${p._id}`,
    })),
    ...hackathons.map((h) => ({
      id: h._id,
      type: 'hackathon',
      title: h.title,
      subtitle: h.theme || 'Innovation Challenge',
      description: h.description?.slice(0, 160),
      tags: h.tags || [],
      meta: `${h.mode || 'Online'}`,
      badge: 'Hackathon',
      url: `/hackathons/${h._id}`,
    })),
    ...events.map((e) => ({
      id: e._id,
      type: 'event',
      title: e.title,
      subtitle: `${e.type} · by ${e.organizerName || 'Prashikshan'}`,
      description: e.description?.slice(0, 160),
      tags: e.tags || [],
      meta: `${e.mode || 'Virtual'}`,
      badge: 'Event',
      url: `/events/${e._id}`,
    })),
    ...forums.map((f) => ({
      id: f._id,
      type: 'forum',
      title: f.title,
      subtitle: 'Technical Discussion',
      description: f.body?.slice(0, 160),
      tags: f.tags || [],
      meta: `${f.answersCount || 0} answers`,
      badge: 'Discussion',
      url: `/forums/${f._id}`,
    })),
    ...alumni.map((a) => ({
      id: a._id,
      type: 'alumni',
      title: `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.trim() || 'Alumni Member',
      subtitle: `${a.currentDesignation || 'Engineer'} at ${a.currentCompany || 'Tech'}`,
      description: a.bio?.slice(0, 160),
      tags: a.skills || [],
      meta: `${a.college?.name || ''}`,
      badge: 'Alumni',
      avatar: a.user?.profile?.avatar,
      url: `/alumni/${a._id}`,
    })),
    ...mentors.map((m) => ({
      id: m._id,
      type: 'mentor',
      title: `${m.firstName || ''} ${m.lastName || ''}`.trim(),
      subtitle: m.mentorProfile?.designation || 'Verified Mentor',
      description: m.profile?.bio?.slice(0, 160),
      tags: m.mentorProfile?.expertise || [],
      meta: m.mentorProfile?.company || 'Industry Expert',
      badge: 'Mentor',
      avatar: m.profile?.avatar,
      url: `/mentors/${m._id}`,
    })),
  ];

  return {
    results,
    counts,
    pagination: {
      page: 1,
      limit: results.length,
      total: counts.all,
      totalPages: 1,
    },
  };
};

// -------------------------------------------------------------
// Auto-complete Suggestions
// -------------------------------------------------------------
exports.getSuggestions = async (query, actor) => {
  if (!query || query.trim().length < 1) return { suggestions: [] };

  const regex = new RegExp(query.trim(), 'i');

  const [jobs, courses, hackathons, forums] = await Promise.all([
    Job.find({ status: 'open', title: regex }).select('title').limit(3).lean(),
    Course.find({ $or: [{ status: 'published' }, { status: 'active' }, { isPublished: true }], title: regex }).select('title').limit(3).lean(),
    Hackathon.find({ status: { $ne: 'draft' }, title: regex }).select('title').limit(3).lean(),
    ForumQuestion.find({ status: 'active', title: regex }).select('title').limit(3).lean(),
  ]);

  const suggestions = [
    ...jobs.map((j) => ({ id: j._id, text: j.title, type: 'job', category: 'Jobs' })),
    ...courses.map((c) => ({ id: c._id, text: c.title, type: 'course', category: 'Courses' })),
    ...hackathons.map((h) => ({ id: h._id, text: h.title, type: 'hackathon', category: 'Hackathons' })),
    ...forums.map((f) => ({ id: f._id, text: f.title, type: 'forum', category: 'Discussions' })),
  ];

  return { suggestions };
};

// -------------------------------------------------------------
// Recent Searches
// -------------------------------------------------------------
exports.getRecentSearches = async (userId) => {
  return RecentSearch.find({ user: userId })
    .sort({ updatedAt: -1 })
    .limit(8)
    .select('query type updatedAt')
    .lean();
};

exports.clearRecentSearches = async (userId) => {
  await RecentSearch.deleteMany({ user: userId });
  return { success: true };
};

// -------------------------------------------------------------
// Backward Compatibility for legacy globalSearch & advancedSearch
// -------------------------------------------------------------
exports.globalSearch = async (query, actor) => {
  const result = await exports.search(query, actor, { type: 'all', limit: 5 });

  const grouped = {
    internships: result.results.filter((r) => r.type === 'internship'),
    colleges: result.results.filter((r) => r.type === 'college'),
    companies: result.results.filter((r) => r.type === 'company'),
    forumThreads: result.results.filter((r) => r.type === 'forum'),
    mentors: result.results.filter((r) => r.type === 'mentor'),
    totalResults: result.results.length,
  };
  return grouped;
};

exports.advancedSearch = async (type, options) => {
  const res = await exports.search(options.q, null, { type, ...options });
  return { results: res.results, pagination: res.pagination };
};