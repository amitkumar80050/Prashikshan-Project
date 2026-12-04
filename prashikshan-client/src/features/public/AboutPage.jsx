import { Link } from 'react-router-dom';
import { ShieldCheck, Target, Award, Users, BookOpen, Building2, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center space-y-4">
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          About Prashikshan
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          Bridging Education & Industry Across India
        </h1>
        <p className="mx-auto max-w-2xl text-base text-ink-600 dark:text-ink-300">
          Prashikshan is the flagship digital platform designed to unite higher education institutions, industry pioneers, and ambitious students into one cohesive talent network.
        </p>
      </div>

      {/* Mission & Vision Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="inline-flex rounded-xl bg-primary-50 p-3 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
            <Target size={24} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink-900 dark:text-white">
            Our Mission
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
            To eliminate the traditional divide between academic curricula and evolving industry skills. We empower every student with verifiable hands-on experience, real-world project portfolios, and direct hiring pathways.
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
            <Award size={24} />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink-900 dark:text-white">
            Our Vision
          </h2>
          <p className="mt-2 text-sm text-ink-600 dark:text-ink-400 leading-relaxed">
            To serve as the national gold standard for experiential higher education, where university credentials and industry competencies converge seamlessly through tamper-resistant verification and fair AI evaluation.
          </p>
        </div>
      </div>

      {/* Key Core Values */}
      <div className="rounded-2xl border border-ink-100 bg-white p-8 dark:border-ink-800 dark:bg-ink-900 space-y-6">
        <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">
          Platform Architecture & Governance Pillars
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-ink-600 dark:text-ink-400">
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-ink-900 dark:text-white flex items-center gap-1.5">
              <ShieldCheck size={16} className="text-emerald-500" /> Complete Auditability
            </h3>
            <p>
              Every role-based action, from verification to candidate shortlisting, is immutably logged for total transparency.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-ink-900 dark:text-white flex items-center gap-1.5">
              <Users size={16} className="text-primary-500" /> Multi-Role Synergy
            </h3>
            <p>
              Dedicated workspaces for 9 distinct stakeholders ensuring student progress is visible to mentors, colleges, and hiring partners.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold text-sm text-ink-900 dark:text-white flex items-center gap-1.5">
              <BookOpen size={16} className="text-indigo-500" /> Skill-First Matching
            </h3>
            <p>
              Fair AI candidate matching driven strictly by demonstrable project evidence, certifications, and skills without bias.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Box */}
      <div className="text-center pt-4">
        <Link
          to="/register"
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-700"
        >
          Join Prashikshan Today
        </Link>
      </div>
    </div>
  );
}
