import { useState } from 'react';
import { ChevronDown, HelpCircle, Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    category: 'Students',
    items: [
      {
        q: 'How do I apply for internships on Prashikshan?',
        a: 'Once registered as a student, complete your profile with your education, skills, and portfolio projects. Browse the Opportunities or Internships tab, review eligibility, and click "Apply". You can track the status of your applications in your student dashboard.',
      },
      {
        q: 'Are the certificates verifiable by third-party employers?',
        a: 'Yes! Every certificate issued through Prashikshan includes a unique verification identifier and a QR code. Employers and universities can verify authenticity directly at /verify-certificate.',
      },
      {
        q: 'How does the AI Resume Analyzer work?',
        a: 'Upload your resume in PDF format or sync it from your profile. Our AI assesses your resume against ATS standards, highlights missing skills, and suggests impact bullet improvements tailored to your target job role.',
      },
    ],
  },
  {
    category: 'Colleges & Institutions',
    items: [
      {
        q: 'How can an institution join the Prashikshan network?',
        a: 'Register as a College Administrator. Your institution profile is verified by the platform administration team within 24-48 hours. Once verified, you can onboard departments, batch cohorts, and host campus placement drives.',
      },
      {
        q: 'Can placement officers export NIRF and NAAC compliance reports?',
        a: 'Yes. The Placement & Analytics modules generate real-time aggregated reports detailing student placement rates, internship completions, corporate partners, and average stipends ready for institutional compliance.',
      },
    ],
  },
  {
    category: 'Companies & Recruiters',
    items: [
      {
        q: 'How does evidence-based candidate matching work?',
        a: 'Our AI candidate matcher analyzes verifiable student credentials—such as completed live projects, test scores, verified GitHub code, and supervisor evaluations—strictly excluding sensitive personal attributes to ensure fair hiring.',
      },
      {
        q: 'Can we post live challenge projects instead of standard internships?',
        a: 'Yes! Companies can submit real-world challenge projects for multidisciplinary student teams. Mentors and company leads supervise progress via interactive Kanban boards and code milestones.',
      },
    ],
  },
];

export default function FaqPage() {
  const [openItems, setOpenItems] = useState({});

  const toggle = (catIdx, itemIdx) => {
    const key = `${catIdx}-${itemIdx}`;
    setOpenItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-12">
      <div className="text-center space-y-3">
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          Knowledge Base & Support
        </span>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto max-w-2xl text-sm text-ink-600 dark:text-ink-400">
          Everything you need to know about the Prashikshan platform, role permissions, and verified workflows.
        </p>
      </div>

      <div className="space-y-8">
        {FAQS.map((category, catIdx) => (
          <div key={category.category} className="space-y-3">
            <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white border-b border-ink-100 pb-2 dark:border-ink-800">
              {category.category}
            </h2>
            <div className="space-y-2">
              {category.items.map((item, itemIdx) => {
                const isOpen = !!openItems[`${catIdx}-${itemIdx}`];
                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-ink-100 bg-white dark:border-ink-800 dark:bg-ink-900 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(catIdx, itemIdx)}
                      className="flex w-full items-center justify-between p-4 text-left font-medium text-sm text-ink-900 dark:text-white hover:bg-ink-50 dark:hover:bg-ink-800/50 transition"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={16}
                        className={`text-ink-400 transition-transform ${isOpen ? 'rotate-180 text-primary-600' : ''}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs leading-relaxed text-ink-600 dark:text-ink-300 border-t border-ink-50 dark:border-ink-800/60">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs text-center dark:border-ink-800 dark:bg-ink-900">
        <h3 className="font-display font-bold text-base text-ink-900 dark:text-white">
          Still have questions?
        </h3>
        <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
          Our institutional support desk is available to assist you.
        </p>
        <div className="mt-4">
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-primary-700"
          >
            <Mail size={14} /> Contact Help Desk
          </Link>
        </div>
      </div>
    </div>
  );
}
