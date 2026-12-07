import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  GraduationCap,
  Building2,
  Users,
  Sparkles,
  Search,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Award,
  Layers,
  Terminal,
  ChevronRight,
  Star,
  ExternalLink,
} from 'lucide-react';

const STATS = [
  { label: 'Enrolled Students', value: '54,000+' },
  { label: 'Partner Institutions', value: '1,280+' },
  { label: 'Hiring Companies', value: '450+' },
  { label: 'Placement Rate', value: '98.4%' },
];

const AUDIENCE_CARDS = [
  {
    role: 'Students & Learners',
    title: 'Bridge the Gap Between Campus & Career',
    description:
      'Access verified internships, live corporate projects, AI-powered resume analysis, and direct mentorship from top industry experts.',
    link: '/register?role=student',
    icon: GraduationCap,
    gradient: 'from-blue-600 to-indigo-600',
    features: ['AI Resume & Skill Gap Analysis', 'One-Click Internship Applications', 'Verifiable Blockchain-Ready Certificates'],
  },
  {
    role: 'Colleges & Universities',
    title: 'Streamline Institutional Placement & Training',
    description:
      'Manage departmental cohorts, corporate recruitment drives, faculty training, and live NIRF/NAAC compliant outcome reports.',
    link: '/register?role=college_admin',
    icon: Building2,
    gradient: 'from-emerald-600 to-teal-600',
    features: ['Automated Drive Coordination', 'Student Readiness Analytics', 'Direct Industry Partnerships'],
  },
  {
    role: 'Companies & Recruiters',
    title: 'Discover & Evaluate Pre-Vetted Talent',
    description:
      'Post internships and jobs, screen candidates with evidence-based AI matching, schedule interviews, and assign real-world projects.',
    link: '/register?role=company_hr',
    icon: Briefcase,
    gradient: 'from-purple-600 to-pink-600',
    features: ['Fair AI Candidate Matching', 'End-to-End Kanban Pipeline', 'Industry Live Projects & Hackathons'],
  },
];

const SAMPLE_OPPORTUNITIES = [
  {
    type: 'internship',
    title: 'Full Stack Engineering Intern',
    company: 'Tata Consultancy Services',
    location: 'Bengaluru / Hybrid',
    stipend: '₹25,000 / month',
    duration: '6 Months',
    tags: ['React', 'Node.js', 'MongoDB'],
  },
  {
    type: 'internship',
    title: 'Data Science & Machine Learning Intern',
    company: 'Infosys Innovation Labs',
    location: 'Hyderabad / Remote',
    stipend: '₹30,000 / month',
    duration: '3 Months',
    tags: ['Python', 'PyTorch', 'SQL'],
  },
  {
    type: 'project',
    title: 'National Micro-Grid IoT Telemetry Platform',
    company: 'Schneider Electric Smart Energy',
    location: 'Virtual Team Workspace',
    duration: '8 Weeks',
    difficulty: 'Advanced',
    tags: ['IoT', 'MQTT', 'Time-Series DB'],
  },
  {
    type: 'mentor',
    title: 'Cloud Architecture & System Design',
    mentor: 'Arunav Sharma',
    role: 'Staff Solutions Architect @ AWS',
    experience: '12+ Years Experience',
    rating: '4.9/5 (128 reviews)',
    tags: ['Cloud', 'Scalability', 'Microservices'],
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Prashikshan bridged our students directly with top engineering companies. Our placement turnaround improved by 40% in one semester.',
    author: 'Prof. Ramesh Kulkarni',
    role: 'Dean of Training & Placement, National Institute of Technology',
  },
  {
    quote:
      'The AI resume analyzer and live project module gave me real production experience that set me apart in technical interviews.',
    author: 'Ananya Deshmukh',
    role: 'Software Engineer @ CloudOps (Placed via Prashikshan)',
  },
  {
    quote:
      'Screening candidates using evidence-based skill evaluation saved our hiring managers weeks of resume parsing. Outstanding platform.',
    author: 'Vikram Seth',
    role: 'VP Talent Acquisition, Apex FinTech Solutions',
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/opportunities?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/opportunities');
    }
  };

  const filteredOpportunities =
    activeTab === 'all'
      ? SAMPLE_OPPORTUNITIES
      : SAMPLE_OPPORTUNITIES.filter((item) => item.type === activeTab);

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        {/* Background ambient decorative glows */}
        <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary-400/20 via-indigo-300/20 to-purple-400/20 blur-3xl dark:from-primary-900/30 dark:via-indigo-900/20 dark:to-purple-950/30" />

        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50/70 px-4 py-1.5 text-xs font-semibold text-primary-800 backdrop-blur-xs transition hover:bg-primary-100/70 dark:border-primary-800 dark:bg-primary-950/60 dark:text-primary-300">
            <Sparkles size={14} className="text-primary-600 dark:text-primary-400" />
            <span>AI Development & Enterprise UI/UX Platform</span>
            <span className="hidden sm:inline-block text-primary-400">·</span>
            <span className="hidden sm:inline-block text-primary-700 dark:text-primary-400 font-mono text-[11px]">v1.0 Ready</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-ink-900 sm:text-6xl dark:text-white">
            Where Academic Excellence <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-primary-600 via-indigo-600 to-accent-600 bg-clip-text text-transparent">
              Meets Industry Leadership
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base text-ink-600 sm:text-lg dark:text-ink-300">
            Prashikshan connects learners, universities, companies, trainers, and mentors into a unified, accredited ecosystem for internships, live projects, hackathons, and career placement.
          </p>

          {/* Search Bar shell */}
          <form onSubmit={handleSearchSubmit} className="mx-auto mt-8 max-w-2xl">
            <div className="relative flex items-center rounded-2xl border border-ink-200 bg-white p-2 shadow-lg transition-all focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-900">
              <Search className="ml-3 text-ink-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search internships, live projects, courses, or mentors..."
                className="w-full bg-transparent px-3 py-2 text-sm text-ink-900 outline-none placeholder:text-ink-400 dark:text-white dark:placeholder:text-ink-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:shadow-md hover:from-primary-700 hover:to-indigo-700"
              >
                <span>Search</span>
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-500 dark:text-ink-400">
              <span>Popular:</span>
              <button type="button" onClick={() => setSearchQuery('Full Stack')} className="hover:text-primary-600 underline">Full Stack</button>
              <button type="button" onClick={() => setSearchQuery('Data Science')} className="hover:text-primary-600 underline">Data Science</button>
              <button type="button" onClick={() => setSearchQuery('IoT Projects')} className="hover:text-primary-600 underline">IoT Projects</button>
              <button type="button" onClick={() => setSearchQuery('Mentorship')} className="hover:text-primary-600 underline">Mentorship</button>
            </div>
          </form>

          {/* Quick CTA Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-ink-800 dark:bg-accent-600 dark:hover:bg-accent-700"
            >
              Browse All Opportunities <ChevronRight size={16} />
            </Link>
            <Link
              to="/verify-certificate"
              className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 shadow-xs transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:bg-ink-800"
            >
              <ShieldCheck size={16} className="text-emerald-600" /> Verify Credential
            </Link>
          </div>

          {/* Platform Statistics */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 rounded-2xl border border-ink-100 bg-white/70 p-6 shadow-sm backdrop-blur-sm sm:grid-cols-4 dark:border-ink-800 dark:bg-ink-900/70">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-2xl font-extrabold text-ink-900 dark:text-white sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-xs text-ink-500 dark:text-ink-400 font-medium">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Three Pillars / Audience Breakdown */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
            Built for the Entire Higher Education Ecosystem
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-ink-500 dark:text-ink-400">
            Dedicated workflows, role-specific tools, and verified governance for every platform stakeholder.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {AUDIENCE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.role}
                className="group relative flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
              >
                <div>
                  <div className={`inline-flex rounded-xl bg-gradient-to-br ${card.gradient} p-3 text-white shadow-sm`}>
                    <Icon size={24} />
                  </div>
                  <div className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {card.role}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-ink-900 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-500 dark:text-ink-400">
                    {card.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-ink-100 pt-4 text-xs text-ink-600 dark:border-ink-800 dark:text-ink-300">
                    {card.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-ink-100 dark:border-ink-800">
                  <Link
                    to={card.link}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                  >
                    Register as {card.role.split(' ')[0]} <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Opportunities Showcase Tabs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
              Featured Industry Opportunities
            </h2>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Explore open positions, corporate projects, and certified mentorship sessions.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white p-1 dark:border-ink-800 dark:bg-ink-900">
            {[
              { id: 'all', label: 'All' },
              { id: 'internship', label: 'Internships' },
              { id: 'project', label: 'Live Projects' },
              { id: 'mentor', label: 'Mentors' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white font-semibold'
                    : 'text-ink-600 hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filteredOpportunities.map((item, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-ink-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                    {item.type}
                  </span>
                  {item.stipend && (
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {item.stipend}
                    </span>
                  )}
                  {item.rating && (
                    <span className="flex items-center gap-1 text-xs font-medium text-amber-500">
                      <Star size={12} fill="currentColor" /> {item.rating}
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white line-clamp-2">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs text-ink-500 dark:text-ink-400 font-medium">
                  {item.company || item.mentor}
                </p>

                <p className="mt-0.5 text-[11px] text-ink-400">
                  {item.location || item.role || item.duration}
                </p>

                <div className="mt-3 flex flex-wrap gap-1">
                  {item.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="rounded bg-ink-50 px-1.5 py-0.5 text-[10px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-ink-100 dark:border-ink-800">
                <Link
                  to="/opportunities"
                  className="flex items-center justify-between text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  <span>View Details</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Verification & Integrity Spotlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-ink-900 via-primary-950 to-indigo-950 p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-primary-200 backdrop-blur-xs">
              <ShieldCheck size={14} className="text-emerald-400" /> Tamper-Resistant National Credentialing
            </span>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-4xl text-white">
              Instant Public Verification for Every Certificate Earned
            </h2>
            <p className="mt-3 text-sm text-primary-100/80 leading-relaxed">
              Every course completion, internship tenure, and live project outcome generates a cryptographic credential with a unique public URL and QR code. Employers and institutions verify records instantly without third-party delay.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/verify-certificate"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-ink-950 shadow-md transition hover:bg-ink-100"
              >
                Test Verification Engine <ArrowRight size={14} />
              </Link>
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Learn Governance Model
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Founder Spotlight */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[320px_1fr] lg:gap-12">
            <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-primary-200/70 bg-gradient-to-br from-primary-950 via-ink-900 to-indigo-950 p-1.5 shadow-lg dark:border-primary-800/60">
              <img
                src="/images/founder-amit-kumar.jpg"
                alt="Amit Kumar, Founder of Prashikshan"
                className="aspect-[4/5] w-full rounded-xl object-cover object-top"
              />
            </div>

            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950/60 dark:text-primary-300">
                <Sparkles size={13} /> Leadership & Vision
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
                  Amit Kumar
                </h2>
                <p className="mt-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
                  Founder, Prashikshan
                </p>
              </div>
              <p className="text-sm leading-relaxed text-ink-600 sm:text-base dark:text-ink-300">
                “Prashikshan was built to ensure every student, regardless of campus or city, has transparent access to verified internships, structured mentorship, real-world industry projects, and credible placement pathways.”
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-white dark:text-ink-900 dark:hover:bg-primary-400"
                >
                  Our Mission <ArrowRight size={14} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-4 py-2 text-xs font-semibold text-ink-700 transition hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
                >
                  Connect with Team
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Testimonials */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
            Trusted by Educators, Students & Industry Leaders
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <div
              key={i}
              className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900"
            >
              <p className="text-sm italic text-ink-600 dark:text-ink-300">
                "{t.quote}"
              </p>
              <div className="mt-4 pt-3 border-t border-ink-100 dark:border-ink-800">
                <div className="font-semibold text-xs text-ink-900 dark:text-white">
                  {t.author}
                </div>
                <div className="text-[11px] text-ink-400">
                  {t.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. High-Conversion CTA Banner */}
      <section className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <div className="rounded-3xl border border-primary-200 bg-gradient-to-r from-primary-50 via-indigo-50 to-purple-50 p-8 sm:p-12 dark:border-primary-900/40 dark:from-primary-950/40 dark:via-indigo-950/40 dark:to-purple-950/40">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
            Join the National Academia–Industry Network Today
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600 dark:text-ink-300">
            Sign up in under 2 minutes. Free access for students and recognized colleges.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:from-primary-700 hover:to-indigo-700"
            >
              Create Free Account <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-700 shadow-xs transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
            >
              Existing User Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
