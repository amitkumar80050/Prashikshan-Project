const Application = require('../../models/Application');
const Job = require('../../models/Job');
const Internship = require('../../models/Internship');
const InternshipApplication = require('../../models/InternshipApplication');
const Student = require('../../models/Student');
const Course = require('../../models/Course');
const CourseProgress = require('../../models/CourseProgress');
const AssessmentSubmission = require('../../models/AssessmentSubmission');
const Company = require('../../models/Company');
const College = require('../../models/College');
const InterviewSession = require('../../models/InterviewSession');
const AiChatMessage = require('../../models/AiChatMessage');
const User = require('../../models/User');

function dateFilter(from, to) {
  const filter = {};
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  return filter;
}

/** Shape every chart-data response the same way so the frontend has one
 *  Chart.js adapter for all of them: { labels: string[], datasets: {label, data}[] } */
function toChartData(rows, labelKey, valueKey, datasetLabel) {
  return {
    labels: rows.map((r) => String(r[labelKey])),
    datasets: [{ label: datasetLabel, data: rows.map((r) => r[valueKey]) }],
  };
}

// ---- Placement analytics ---------------------------------------------------

exports.getPlacementAnalytics = async (tenantFilter = {}, { from, to } = {}) => {
  const jobIds = await Job.find(tenantFilter).distinct('_id');
  const range = dateFilter(from, to);

  const [statusBreakdown, monthlyPlacements, topCompanies] = await Promise.all([
    Application.aggregate([
      { $match: { jobId: { $in: jobIds }, ...range } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      { $match: { jobId: { $in: jobIds }, status: 'offer_accepted', ...range } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$updatedAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Application.aggregate([
      { $match: { status: 'offer_accepted', ...range } },
      { $lookup: { from: 'jobs', localField: 'jobId', foreignField: '_id', as: 'job' } },
      { $unwind: '$job' },
      { $group: { _id: '$job.companyId', placements: { $sum: 1 } } },
      { $sort: { placements: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'companies', localField: '_id', foreignField: '_id', as: 'company' } },
      { $unwind: '$company' },
      { $project: { name: '$company.name', placements: 1 } },
    ]),
  ]);

  const totalPlaced = statusBreakdown.find((s) => s._id === 'offer_accepted')?.count || 0;
  const totalApplications = statusBreakdown.reduce((sum, s) => sum + s.count, 0);

  return {
    summary: {
      totalApplications,
      totalPlaced,
      placementRate: totalApplications ? Math.round((totalPlaced / totalApplications) * 100) : 0,
    },
    statusBreakdown: toChartData(
      statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      'status',
      'count',
      'Applications by status'
    ),
    monthlyPlacementsTrend: toChartData(
      monthlyPlacements.map((m) => ({ month: m._id, count: m.count })),
      'month',
      'count',
      'Placements per month'
    ),
    topCompanies: toChartData(topCompanies, 'name', 'placements', 'Placements by company'),
  };
};

// ---- Internship analytics ---------------------------------------------------

exports.getInternshipAnalytics = async (tenantFilter = {}, { from, to } = {}) => {
  const internshipIds = await Internship.find(tenantFilter).distinct('_id');
  const range = dateFilter(from, to);

  const [statusBreakdown, modeBreakdown, completionRate] = await Promise.all([
    InternshipApplication.aggregate([
      { $match: { internshipId: { $in: internshipIds }, ...range } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Internship.aggregate([
      { $match: { _id: { $in: internshipIds } } },
      { $group: { _id: '$mode', count: { $sum: 1 } } },
    ]),
    InternshipApplication.aggregate([
      { $match: { internshipId: { $in: internshipIds } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const completion = completionRate[0] || { total: 0, completed: 0 };

  return {
    summary: {
      totalInternships: internshipIds.length,
      completionRate: completion.total ? Math.round((completion.completed / completion.total) * 100) : 0,
    },
    statusBreakdown: toChartData(
      statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      'status',
      'count',
      'Applications by status'
    ),
    modeBreakdown: toChartData(
      modeBreakdown.map((m) => ({ mode: m._id, count: m.count })),
      'mode',
      'count',
      'Internships by mode'
    ),
  };
};

// ---- Student performance analytics -------------------------------------------

exports.getStudentPerformanceAnalytics = async (studentId) => {
  const student = await Student.findById(studentId);
  if (!student) return null;

  const [courseProgress, assessmentSubmissions, applications, internshipApplications] = await Promise.all([
    CourseProgress.find({ studentId }).populate('courseId', 'title'),
    AssessmentSubmission.find({ studentId }),
    Application.find({ studentId }),
    InternshipApplication.find({ studentId }),
  ]);

  const passedAssessments = assessmentSubmissions.filter((a) => a.passed).length;
  const avgAssessmentScore = assessmentSubmissions.length
    ? Math.round(assessmentSubmissions.reduce((sum, a) => sum + a.score, 0) / assessmentSubmissions.length)
    : 0;

  return {
    summary: {
      cgpa: student.cgpa,
      coursesEnrolled: courseProgress.length,
      coursesCompleted: courseProgress.filter((c) => c.completedAt).length,
      assessmentsPassed: passedAssessments,
      avgAssessmentScore,
      jobApplications: applications.length,
      internshipApplications: internshipApplications.length,
    },
    courseProgress: toChartData(
      courseProgress.map((c) => ({ title: c.courseId?.title || 'Unknown', percent: c.percentComplete })),
      'title',
      'percent',
      'Course completion %'
    ),
    applicationOutcomes: toChartData(
      Object.entries(
        applications.reduce((acc, a) => ({ ...acc, [a.status]: (acc[a.status] || 0) + 1 }), {})
      ).map(([status, count]) => ({ status, count })),
      'status',
      'count',
      'Job application outcomes'
    ),
  };
};

// ---- Company analytics --------------------------------------------------------

exports.getCompanyAnalytics = async (companyId) => {
  const company = await Company.findById(companyId);
  if (!company) return null;

  const [jobIds, internshipIds] = await Promise.all([
    Job.find({ company: companyId }).distinct('_id'),
    Internship.find({ company: companyId }).distinct('_id'),
  ]);

  const [applicationVolume, hireRate, avgTimeToHireAgg] = await Promise.all([
    Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Application.aggregate([
      { $match: { jobId: { $in: jobIds } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          hired: { $sum: { $cond: [{ $eq: ['$status', 'offer_accepted'] }, 1, 0] } },
        },
      },
    ]),
    Application.aggregate([
      { $match: { jobId: { $in: jobIds }, status: 'offer_accepted' } },
      { $project: { daysToHire: { $divide: [{ $subtract: ['$updatedAt', '$createdAt'] }, 1000 * 60 * 60 * 24] } } },
      { $group: { _id: null, avgDays: { $avg: '$daysToHire' } } },
    ]),
  ]);

  const hire = hireRate[0] || { total: 0, hired: 0 };

  return {
    summary: {
      totalJobPostings: jobIds.length,
      totalInternshipPostings: internshipIds.length,
      hireRate: hire.total ? Math.round((hire.hired / hire.total) * 100) : 0,
      avgDaysToHire: avgTimeToHireAgg[0]?.avgDays ? Math.round(avgTimeToHireAgg[0].avgDays) : null,
    },
    applicationVolumeTrend: toChartData(
      applicationVolume.map((a) => ({ month: a._id, count: a.count })),
      'month',
      'count',
      'Applications received per month'
    ),
  };
};

// ---- AI feature usage reports -------------------------------------------------

exports.getAiReports = async ({ from, to } = {}) => {
  const range = dateFilter(from, to);

  const [chatVolume, interviewSessions, avgInterviewScore] = await Promise.all([
    AiChatMessage.aggregate([
      { $match: { role: 'user', ...range } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    InterviewSession.aggregate([
      { $match: range },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    InterviewSession.aggregate([
      { $match: { status: 'completed', overallScore: { $ne: null } } },
      { $group: { _id: null, avgScore: { $avg: '$overallScore' } } },
    ]),
  ]);

  return {
    summary: {
      totalChatMessages: chatVolume.reduce((sum, c) => sum + c.count, 0),
      totalInterviewSessions: interviewSessions.reduce((sum, s) => sum + s.count, 0),
      avgInterviewScore: avgInterviewScore[0]?.avgScore ? Math.round(avgInterviewScore[0].avgScore * 10) / 10 : null,
    },
    chatVolumeTrend: toChartData(
      chatVolume.map((c) => ({ date: c._id, count: c.count })),
      'date',
      'count',
      'AI chatbot messages per day'
    ),
    interviewSessionStatus: toChartData(
      interviewSessions.map((s) => ({ status: s._id, count: s.count })),
      'status',
      'count',
      'Interview simulator sessions'
    ),
  };
};

// ---- Admin / platform-wide reports --------------------------------------------

exports.getAdminReports = async () => {
  const [usersByRole, collegeVerification, companyVerification, monthlySignups] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    College.aggregate([{ $group: { _id: '$isVerified', count: { $sum: 1 } } }]),
    Company.aggregate([{ $group: { _id: '$isVerified', count: { $sum: 1 } } }]),
    User.aggregate([
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);

  return {
    summary: {
      totalUsers: usersByRole.reduce((sum, r) => sum + r.count, 0),
      totalColleges: collegeVerification.reduce((sum, c) => sum + c.count, 0),
      totalCompanies: companyVerification.reduce((sum, c) => sum + c.count, 0),
    },
    usersByRole: toChartData(
      usersByRole.map((r) => ({ role: r._id, count: r.count })),
      'role',
      'count',
      'Users by role'
    ),
    collegeVerification: toChartData(
      collegeVerification.map((c) => ({ status: c._id ? 'Verified' : 'Pending', count: c.count })),
      'status',
      'count',
      'College verification status'
    ),
    companyVerification: toChartData(
      companyVerification.map((c) => ({ status: c._id ? 'Verified' : 'Pending', count: c.count })),
      'status',
      'count',
      'Company verification status'
    ),
    monthlySignups: toChartData(
      monthlySignups.map((m) => ({ month: m._id, count: m.count })),
      'month',
      'count',
      'New signups per month'
    ),
  };
};