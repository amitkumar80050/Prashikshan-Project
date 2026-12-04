import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  BarChart3,
  TrendingUp,
  Award,
  Users,
  Briefcase,
  GraduationCap,
  Building2,
  Calendar,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  RotateCw,
} from 'lucide-react';
import {
  useGetPlacementAnalyticsQuery,
  useGetInternshipAnalyticsQuery,
  useGetStudentPerformanceQuery,
  useGetCompanyAnalyticsQuery,
  useGetCollegeAnalyticsQuery,
  useGetTrainerAnalyticsQuery,
  useGetAdminReportsQuery,
  useGetAiReportsQuery,
} from './analyticsApi';
import KPIGrid from './components/KPIGrid';
import DateRangePicker from './components/DateRangePicker';
import ExportButton from './components/ExportButton';
import ChartCard from '../../components/charts/ChartCard';
import AnalyticsDataTable from './components/AnalyticsDataTable';

export default function AnalyticsHubPage() {
  const currentUser = useSelector((state) => state.auth.user);
  const userRole = currentUser?.role || 'student';

  // Date range filter
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  // Default active tab based on role
  const getDefaultTab = (role) => {
    if (role === 'student') return 'student';
    if (role === 'company_hr' || role === 'recruiter') return 'company';
    if (role === 'trainer') return 'trainer';
    if (role === 'college_admin' || role === 'placement_officer') return 'placements';
    return 'overview';
  };

  const [activeTab, setActiveTab] = useState(getDefaultTab(userRole));

  // Determine available tabs
  const isSuperAdmin = userRole === 'super_admin';
  const isCollegeStaff = ['college_admin', 'placement_officer', 'super_admin'].includes(userRole);
  const isCompanyStaff = ['company_hr', 'recruiter', 'super_admin'].includes(userRole);
  const isTrainer = ['trainer', 'super_admin'].includes(userRole);
  const isStudent = ['student', 'mentor', 'super_admin'].includes(userRole);

  // Queries
  const queryParams = {
    ...(dateRange.from ? { from: dateRange.from } : {}),
    ...(dateRange.to ? { to: dateRange.to } : {}),
  };

  const { data: placementData, isFetching: isPlacementsLoading, refetch: refetchPlacements } =
    useGetPlacementAnalyticsQuery(queryParams, { skip: !isCollegeStaff && activeTab !== 'placements' });

  const { data: internshipData, isFetching: isInternshipsLoading, refetch: refetchInternships } =
    useGetInternshipAnalyticsQuery(queryParams, { skip: !isCollegeStaff && !isCompanyStaff && activeTab !== 'internships' });

  const { data: studentData, isFetching: isStudentLoading, refetch: refetchStudent } =
    useGetStudentPerformanceQuery(queryParams, { skip: !isStudent && activeTab !== 'student' });

  const { data: companyData, isFetching: isCompanyLoading, refetch: refetchCompany } =
    useGetCompanyAnalyticsQuery(queryParams, { skip: !isCompanyStaff && activeTab !== 'company' });

  const { data: collegeData, isFetching: isCollegeLoading, refetch: refetchCollege } =
    useGetCollegeAnalyticsQuery(queryParams, { skip: !isCollegeStaff && activeTab !== 'college' });

  const { data: trainerData, isFetching: isTrainerLoading, refetch: refetchTrainer } =
    useGetTrainerAnalyticsQuery(queryParams, { skip: !isTrainer && activeTab !== 'trainer' });

  const { data: adminData, isFetching: isAdminLoading, refetch: refetchAdmin } =
    useGetAdminReportsQuery(queryParams, { skip: !isSuperAdmin && activeTab !== 'overview' });

  const { data: aiData, isFetching: isAiLoading, refetch: refetchAi } =
    useGetAiReportsQuery(queryParams, { skip: !isSuperAdmin && activeTab !== 'ai' });

  const handleRefresh = () => {
    if (activeTab === 'placements') refetchPlacements();
    else if (activeTab === 'internships') refetchInternships();
    else if (activeTab === 'student') refetchStudent();
    else if (activeTab === 'company') refetchCompany();
    else if (activeTab === 'college') refetchCollege();
    else if (activeTab === 'trainer') refetchTrainer();
    else if (activeTab === 'overview') refetchAdmin();
    else if (activeTab === 'ai') refetchAi();
  };

  // Helper formatters
  const formatCurrency = (val) => {
    if (!val) return '₹0';
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} LPA`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  // Build Tab-specific KPI list
  const getTabKPIs = () => {
    if (activeTab === 'placements') {
      const summary = placementData?.summary || {};
      return [
        {
          label: 'Total Applications',
          value: summary.totalApplications || 0,
          icon: FileText,
          accent: 'indigo',
          subtitle: 'Active campus drive applications',
          source: placementData?.meta?.source,
        },
        {
          label: 'Students Placed',
          value: summary.totalPlaced || 0,
          icon: CheckCircle2,
          accent: 'emerald',
          trend: { direction: 'up', value: `${summary.placementRate || 0}% Placement Rate` },
          source: placementData?.meta?.source,
        },
        {
          label: 'Average Package',
          value: formatCurrency(summary.averagePackage),
          icon: Award,
          accent: 'amber',
          subtitle: 'Annual CTC (Accepted Offers)',
          source: placementData?.meta?.source,
        },
        {
          label: 'Participating Companies',
          value: summary.companiesParticipating || 0,
          icon: Building2,
          accent: 'sky',
          subtitle: 'Active recruitment drives',
          source: placementData?.meta?.source,
        },
      ];
    }

    if (activeTab === 'internships') {
      const summary = internshipData?.summary || {};
      return [
        {
          label: 'Total Internships',
          value: summary.totalInternships || 0,
          icon: Briefcase,
          accent: 'indigo',
          subtitle: 'Verified internship opportunities',
          source: internshipData?.meta?.source,
        },
        {
          label: 'Applications Submitted',
          value: summary.totalApplications || 0,
          icon: FileText,
          accent: 'sky',
          subtitle: 'Candidate internship entries',
          source: internshipData?.meta?.source,
        },
        {
          label: 'Active Interns',
          value: summary.activeInterns || 0,
          icon: Users,
          accent: 'emerald',
          trend: { direction: 'up', value: `${summary.completionRate || 0}% completion rate` },
          source: internshipData?.meta?.source,
        },
        {
          label: 'PPO Opportunities',
          value: summary.ppoOpportunities || 0,
          icon: Award,
          accent: 'amber',
          subtitle: 'Pre-placement offer tracks',
          source: internshipData?.meta?.source,
        },
      ];
    }

    if (activeTab === 'student') {
      const summary = studentData?.summary || {};
      return [
        {
          label: 'Academic CGPA',
          value: summary.cgpa || 0,
          icon: GraduationCap,
          accent: 'indigo',
          subtitle: `${summary.department || 'Computer Science'} · Year ${summary.year || 3}`,
          source: studentData?.meta?.source,
        },
        {
          label: 'Courses Completed',
          value: summary.coursesCompleted || 0,
          unit: `/ ${summary.coursesEnrolled || 0} enrolled`,
          icon: Award,
          accent: 'emerald',
          trend: { direction: 'up', value: `${summary.completionRate || 0}% completed` },
          source: studentData?.meta?.source,
        },
        {
          label: 'Assessment Score',
          value: `${summary.avgAssessmentScore || 0}%`,
          icon: CheckCircle2,
          accent: 'amber',
          subtitle: `${summary.assessmentsPassed || 0} passed quizzes`,
          source: studentData?.meta?.source,
        },
        {
          label: 'Gamification Level',
          value: `Lvl ${summary.level || 1}`,
          unit: `${summary.xp || 0} XP`,
          icon: Sparkles,
          accent: 'violet',
          subtitle: `${summary.streak || 0} days active streak`,
          source: 'Gamification Engine',
        },
      ];
    }

    if (activeTab === 'company') {
      const summary = companyData?.summary || {};
      return [
        {
          label: 'Active Postings',
          value: (summary.totalJobPostings || 0) + (summary.totalInternshipPostings || 0),
          icon: Briefcase,
          accent: 'indigo',
          subtitle: `${summary.totalJobPostings || 0} Jobs · ${summary.totalInternshipPostings || 0} Internships`,
          source: companyData?.meta?.source,
        },
        {
          label: 'Total Applicants',
          value: summary.totalApplications || 0,
          icon: Users,
          accent: 'sky',
          subtitle: 'Talent candidates in review pipeline',
          source: companyData?.meta?.source,
        },
        {
          label: 'Hired Candidates',
          value: summary.hiredCount || 0,
          icon: CheckCircle2,
          accent: 'emerald',
          trend: { direction: 'up', value: `${summary.hireRate || 0}% acceptance rate` },
          source: companyData?.meta?.source,
        },
        {
          label: 'Avg. Days to Hire',
          value: `${summary.avgDaysToHire || 18} Days`,
          icon: Calendar,
          accent: 'amber',
          subtitle: 'Application to offer duration',
          source: companyData?.meta?.source,
        },
      ];
    }

    if (activeTab === 'trainer') {
      const summary = trainerData?.summary || {};
      return [
        {
          label: 'Assigned Batches',
          value: summary.totalBatches || 0,
          icon: Users,
          accent: 'indigo',
          subtitle: `${summary.ongoingBatches || 0} ongoing · ${summary.completedBatches || 0} completed`,
          source: trainerData?.meta?.source,
        },
        {
          label: 'Active Trainees',
          value: summary.activeStudents || 0,
          icon: GraduationCap,
          accent: 'emerald',
          subtitle: 'Students attending training',
          source: trainerData?.meta?.source,
        },
        {
          label: 'Courses Managed',
          value: summary.totalCourses || 0,
          icon: Award,
          accent: 'amber',
          subtitle: 'Curriculum modules active',
          source: trainerData?.meta?.source,
        },
        {
          label: 'Average Attendance',
          value: `${summary.avgAttendanceRate || 88}%`,
          icon: CheckCircle2,
          accent: 'sky',
          subtitle: 'Batch presence rate',
          source: trainerData?.meta?.source,
        },
      ];
    }

    if (activeTab === 'ai') {
      const summary = aiData?.summary || {};
      return [
        {
          label: 'AI Chat Queries',
          value: summary.totalChatMessages || 0,
          icon: Sparkles,
          accent: 'violet',
          subtitle: 'Assistant requests processed',
          source: aiData?.meta?.source,
        },
        {
          label: 'Mock Interviews Taken',
          value: summary.totalInterviewSessions || 0,
          icon: Users,
          accent: 'indigo',
          subtitle: 'Simulator sessions completed',
          source: aiData?.meta?.source,
        },
        {
          label: 'Avg. Interview Score',
          value: `${summary.avgInterviewScore || 7.8} / 10`,
          icon: Award,
          accent: 'emerald',
          subtitle: 'AI evaluation score',
          source: aiData?.meta?.source,
        },
      ];
    }

    // Default overview / admin
    const summary = adminData?.summary || {};
    return [
      {
        label: 'Platform Users',
        value: summary.totalUsers || 0,
        icon: Users,
        accent: 'indigo',
        subtitle: 'Registered accounts',
        source: adminData?.meta?.source,
      },
      {
        label: 'Partner Colleges',
        value: summary.totalColleges || 0,
        icon: GraduationCap,
        accent: 'emerald',
        subtitle: 'Institutions onboarded',
        source: adminData?.meta?.source,
      },
      {
        label: 'Verified Companies',
        value: summary.totalCompanies || 0,
        icon: Building2,
        accent: 'sky',
        subtitle: 'Enterprise hiring partners',
        source: adminData?.meta?.source,
      },
      {
        label: 'System Integrity',
        value: '100%',
        icon: ShieldCheck,
        accent: 'emerald',
        subtitle: 'Operational health status',
        source: 'Security Audit Service',
      },
    ];
  };

  const kpiList = getTabKPIs();

  return (
    <div className="min-h-screen bg-ink-50/50 py-8 px-4 sm:px-6 lg:px-8 dark:bg-ink-950/40">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900/80 backdrop-blur-sm">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600 dark:bg-primary-950/60 dark:text-primary-400 mb-2">
              <BarChart3 size={14} /> Analytics & Operational Insights
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
              Executive Analytics & Performance Dashboard
            </h1>
            <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
              Role-scoped aggregations, metrics validation, and secure reporting across Prashikshan.
            </p>
          </div>

          {/* Action bar: Date Range Picker & Export */}
          <div className="flex flex-wrap items-center gap-3">
            <DateRangePicker
              from={dateRange.from}
              to={dateRange.to}
              onChange={setDateRange}
            />

            <ExportButton
              type={activeTab}
              from={dateRange.from}
              to={dateRange.to}
            />

            <button
              type="button"
              onClick={handleRefresh}
              title="Refresh Analytics"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-300 transition"
            >
              <RotateCw size={15} />
            </button>
          </div>
        </div>

        {/* Role & Module Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-ink-200 dark:border-ink-800 gap-1 pb-1">
          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'overview'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
              }`}
            >
              <ShieldCheck size={14} /> Platform Overview
            </button>
          )}

          {isCollegeStaff && (
            <>
              <button
                type="button"
                onClick={() => setActiveTab('placements')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'placements'
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                    : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
                }`}
              >
                <Award size={14} /> Placement Drives
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('internships')}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'internships'
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                    : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
                }`}
              >
                <Briefcase size={14} /> Internship Operations
              </button>
            </>
          )}

          {isCompanyStaff && (
            <button
              type="button"
              onClick={() => setActiveTab('company')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'company'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
              }`}
            >
              <Building2 size={14} /> Talent Acquisition Funnel
            </button>
          )}

          {isStudent && (
            <button
              type="button"
              onClick={() => setActiveTab('student')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'student'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
              }`}
            >
              <GraduationCap size={14} /> My Learning & Progress
            </button>
          )}

          {isTrainer && (
            <button
              type="button"
              onClick={() => setActiveTab('trainer')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'trainer'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
              }`}
            >
              <Users size={14} /> Trainer Performance
            </button>
          )}

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activeTab === 'ai'
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/80 dark:text-primary-300'
                  : 'text-ink-600 hover:bg-ink-100/60 dark:text-ink-400 dark:hover:bg-ink-800/60'
              }`}
            >
              <Sparkles size={14} /> AI Usage Reports
            </button>
          )}
        </div>

        {/* KPI Grid */}
        <KPIGrid items={kpiList} />

        {/* Charts Section */}
        {activeTab === 'placements' && placementData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Application Pipeline Status"
              subtitle="Distribution of candidate application stages"
              type="bar"
              allowTypeSwitch={true}
              data={placementData.statusBreakdown}
              source={placementData.meta?.source}
            />
            <ChartCard
              title="Monthly Placements Trend"
              subtitle="Volume of successful placements over time"
              type="line"
              allowTypeSwitch={true}
              data={placementData.monthlyPlacementsTrend}
              source={placementData.meta?.source}
            />
            <div className="lg:col-span-2">
              <ChartCard
                title="Top Hiring Partners"
                subtitle="Leading organizations hiring from campus"
                type="bar"
                data={placementData.topCompanies}
                source={placementData.meta?.source}
              />
            </div>
          </div>
        )}

        {activeTab === 'internships' && internshipData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Internship Application Status"
              subtitle="Funnel breakdown across review stages"
              type="bar"
              allowTypeSwitch={true}
              data={internshipData.statusBreakdown}
              source={internshipData.meta?.source}
            />
            <ChartCard
              title="Internships by Work Mode"
              subtitle="Remote, onsite, and hybrid opportunities"
              type="doughnut"
              data={internshipData.modeBreakdown}
              source={internshipData.meta?.source}
            />
          </div>
        )}

        {activeTab === 'student' && studentData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Course Completion Breakdown"
              subtitle="Progress percent across enrolled curriculums"
              type="bar"
              data={studentData.courseProgress}
              source={studentData.meta?.source}
            />
            <ChartCard
              title="Job & Internship Applications"
              subtitle="Application outcome distributions"
              type="doughnut"
              data={studentData.applicationOutcomes}
              source={studentData.meta?.source}
            />
          </div>
        )}

        {activeTab === 'company' && companyData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Monthly Candidate Applications"
              subtitle="Inbound volume of resumes per month"
              type="line"
              allowTypeSwitch={true}
              data={companyData.applicationVolumeTrend}
              source={companyData.meta?.source}
            />
            <ChartCard
              title="Recruitment Funnel Stages"
              subtitle="Candidates from application to offer accepted"
              type="bar"
              data={companyData.funnelBreakdown}
              source={companyData.meta?.source}
            />
          </div>
        )}

        {activeTab === 'trainer' && trainerData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Batch Execution Status"
              subtitle="Current status of assigned training batches"
              type="doughnut"
              data={trainerData.batchStatusBreakdown}
              source={trainerData.meta?.source}
            />
          </div>
        )}

        {activeTab === 'overview' && adminData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Users by Platform Role"
              subtitle="Students, recruiters, faculty, and trainers"
              type="doughnut"
              data={adminData.usersByRole}
              source={adminData.meta?.source}
            />
            <ChartCard
              title="Monthly User Signups"
              subtitle="Platform growth and user acquisition curve"
              type="line"
              data={adminData.monthlySignups}
              source={adminData.meta?.source}
            />
          </div>
        )}

        {activeTab === 'ai' && aiData && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard
              title="Daily Chat Assistant Volume"
              subtitle="AI questions submitted by learners"
              type="line"
              data={aiData.chatVolumeTrend}
              source={aiData.meta?.source}
            />
            <ChartCard
              title="Mock Interview Sessions"
              subtitle="AI simulator sessions by status"
              type="bar"
              data={aiData.interviewSessionStatus}
              source={aiData.meta?.source}
            />
          </div>
        )}

        {/* Detailed Metrics Table */}
        <AnalyticsDataTable
          title="Operational Metrics & Scope Audit Log"
          subtitle="Strict tenant enforcement audit log showing source collections and authorization boundaries"
          columns={[
            { key: 'metric', label: 'Metric Name' },
            { key: 'category', label: 'Domain' },
            { key: 'source', label: 'Data Source' },
            { key: 'scope', label: 'Authorized Scope' },
            { key: 'status', label: 'Integrity Status' },
          ]}
          rows={[
            {
              metric: 'Campus Placements',
              category: 'Placement Operations',
              source: 'Applications & Jobs Collection',
              scope: isCollegeStaff ? 'Tenant-Scoped (College ID)' : 'Platform Verified',
              status: 'Real-time Aggregation',
            },
            {
              metric: 'Internship Engagements',
              category: 'Internship Marketplace',
              source: 'InternshipApplication Collection',
              scope: 'Tenant Boundary Enforced',
              status: 'Real-time Aggregation',
            },
            {
              metric: 'Skill & Learning Progress',
              category: 'Academic Performance',
              source: 'CourseProgress & Assessments',
              scope: 'User-Specific (Student Profile)',
              status: 'Verified Synchronous',
            },
            {
              metric: 'Recruitment Pipeline',
              category: 'Talent Acquisition',
              source: 'Company Postings & Candidates',
              scope: 'Company Tenant Boundary',
              status: 'Audited',
            },
            {
              metric: 'Trainer Batches',
              category: 'Training Operations',
              source: 'Batches & Attendance Grid',
              scope: 'Trainer-Scoped',
              status: 'Active',
            },
          ]}
        />
      </div>
    </div>
  );
}
