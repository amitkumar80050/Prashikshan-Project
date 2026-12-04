import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Building2, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';

const WORKFLOWS = {
  student: {
    title: 'For Students & Learners',
    steps: [
      {
        step: '01',
        title: 'Complete Dynamic Profile',
        description: 'Add your education, skills, verified projects, and let the AI resume builder format your credentials.',
      },
      {
        step: '02',
        title: 'Explore & One-Click Apply',
        description: 'Browse verified internships, corporate live projects, and hackathons with matching score insights.',
      },
      {
        step: '03',
        title: 'Daily Tracking & Mentor Collaboration',
        description: 'Submit daily logs, weekly reports, track attendance, and receive structured feedback from assigned mentors.',
      },
      {
        step: '04',
        title: 'Earn Cryptographic Certificates',
        description: 'Receive QR-coded, blockchain-ready certificates verifiable by future employers worldwide.',
      },
    ],
  },
  college: {
    title: 'For Colleges & Universities',
    steps: [
      {
        step: '01',
        title: 'Institution Verification',
        description: 'Register with institutional credentials and get verified by the platform governance authority.',
      },
      {
        step: '02',
        title: 'Onboard Departments & Cohorts',
        description: 'Manage departmental student rosters, faculty coordinators, and curricular training programs.',
      },
      {
        step: '03',
        title: 'Host On-Campus Recruitment Drives',
        description: 'Invite vetted companies, filter eligible student batches, and schedule interview rounds in real time.',
      },
      {
        step: '04',
        title: 'NAAC / NIRF Ready Reporting',
        description: 'Export verifiable placement statistics, corporate partnership records, and student outcome metrics.',
      },
    ],
  },
  company: {
    title: 'For Companies & Recruiters',
    steps: [
      {
        step: '01',
        title: 'Company Profile & Recruiter Team',
        description: 'Establish company branding, verify tax/corporate identity, and invite recruitment team members.',
      },
      {
        step: '02',
        title: 'Publish Opportunities & Projects',
        description: 'Post structured internships, full-time engineering roles, and challenge problem statements.',
      },
      {
        step: '03',
        title: 'AI Candidate Matching & Kanban',
        description: 'Screen candidates using evidence-based skill evaluation and move applicants through the hiring pipeline.',
      },
      {
        step: '04',
        title: 'Issue Offers & Supervise Interns',
        description: 'Roll out official offer letters, monitor daily supervisor logs, and approve final completion certificates.',
      },
    ],
  },
};

export default function HowItWorksPage() {
  const [role, setRole] = useState('student');
  const activeFlow = WORKFLOWS[role];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center space-y-3">
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          User Workflows
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          How Prashikshan Works
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-ink-600 dark:text-ink-400">
          A seamless, transparent workflow designed for learners, institutions, and enterprise partners.
        </p>

        {/* Role Switcher Tabs */}
        <div className="mt-6 inline-flex items-center gap-2 rounded-2xl border border-ink-200 bg-white p-1.5 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              role === 'student'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            <GraduationCap size={16} /> Students
          </button>
          <button
            type="button"
            onClick={() => setRole('college')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              role === 'college'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            <Building2 size={16} /> Colleges
          </button>
          <button
            type="button"
            onClick={() => setRole('company')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              role === 'company'
                ? 'bg-primary-600 text-white shadow-xs'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            <Briefcase size={16} /> Companies
          </button>
        </div>
      </div>

      {/* Workflow Step Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {activeFlow.steps.map((item) => (
          <div
            key={item.step}
            className="relative flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900"
          >
            <div>
              <div className="font-mono text-xs font-bold text-primary-600 dark:text-primary-400">
                STEP {item.step}
              </div>
              <h3 className="mt-2 font-display text-base font-bold text-ink-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                {item.description}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-ink-50 dark:border-ink-800/60 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 size={14} /> Built-in compliance & auditability
            </div>
          </div>
        ))}
      </div>

      {/* CTA Box */}
      <div className="rounded-2xl border border-ink-100 bg-white p-8 text-center shadow-xs dark:border-ink-800 dark:bg-ink-900">
        <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
          Ready to get started?
        </h2>
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
          Create your account now to access all modules.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link
            to={`/register?role=${role === 'student' ? 'student' : role === 'college' ? 'college_admin' : 'company_hr'}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
          >
            Register as {role === 'student' ? 'Student' : role === 'college' ? 'College' : 'Company'} <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
