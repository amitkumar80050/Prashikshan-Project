import { Link } from 'react-router-dom';
import {
  Sparkles,
  Briefcase,
  GraduationCap,
  Users,
  Code2,
  Calendar,
  Award,
  Layers,
  Search,
  MessageSquare,
  ShieldCheck,
  TrendingUp,
  FileCheck2,
} from 'lucide-react';

const FEATURE_MODULES = [
  {
    icon: Sparkles,
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-950 dark:text-purple-300',
    title: 'AI Career Assistant & ATS Analyzer',
    description:
      'Provides actionable resume scoring, skill gap diagnostics, step-by-step career roadmaps, and conversational guidance tailored to target roles.',
  },
  {
    icon: Code2,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950 dark:text-blue-300',
    title: 'Live Industry Projects & Teams',
    description:
      'Students collaborate in real-world corporate sprints with GitHub integration, Kanban task boards, milestone submissions, and corporate evaluation.',
  },
  {
    icon: Briefcase,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950 dark:text-emerald-300',
    title: 'Internship Lifecycle & Daily Tracking',
    description:
      'End-to-end internship coordination including application review, supervisor daily logs, weekly progress reports, and digital attendance verification.',
  },
  {
    icon: Users,
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300',
    title: '1-on-1 Mentorship Marketplace',
    description:
      'Discover industry specialists, book 1-on-1 career guidance sessions, receive portfolio evaluations, and gather structured feedback.',
  },
  {
    icon: Award,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950 dark:text-amber-300',
    title: 'Tamper-Resistant Credentialing',
    description:
      'Instant generation of cryptographic certificates with embedded QR codes and public verification endpoints for universities and employers.',
  },
  {
    icon: TrendingUp,
    color: 'text-rose-600 bg-rose-50 dark:bg-rose-950 dark:text-rose-300',
    title: 'Role-Scoped Analytics & NIRF Reports',
    description:
      'Comprehensive data dashboards for college placement officers, company HR leaders, and platform administrators with exportable metrics.',
  },
  {
    icon: MessageSquare,
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-950 dark:text-teal-300',
    title: 'Real-Time Chat & Discussion Forums',
    description:
      'Socket.io enabled one-on-one and group messaging combined with a community knowledge base, upvoting, tag filtering, and accepted solutions.',
  },
  {
    icon: Layers,
    color: 'text-orange-600 bg-orange-50 dark:bg-orange-950 dark:text-orange-300',
    title: 'National Hackathons & Gamification',
    description:
      'Host nationwide hackathons with team workspaces and rubric-based judging. Reward learner consistency with XP, achievement badges, and streaks.',
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center space-y-3">
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          Platform Capabilities
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          A Full-Stack Solution for Academia & Industry
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-ink-600 dark:text-ink-400">
          Engineered to institutional standards with RBAC authorization, real-time messaging, and comprehensive auditability.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURE_MODULES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-6 shadow-xs transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
            >
              <div>
                <div className={`inline-flex rounded-xl p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-primary-200 bg-primary-50/50 p-6 text-center dark:border-primary-900/40 dark:bg-primary-950/20">
        <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
          Ready to experience the Prashikshan platform?
        </h2>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            to="/register"
            className="rounded-xl bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-700"
          >
            Create Your Account
          </Link>
          <Link
            to="/opportunities"
            className="rounded-xl border border-ink-200 bg-white px-5 py-2.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
          >
            Explore Live Postings
          </Link>
        </div>
      </div>
    </div>
  );
}
