import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../auth/authSlice';
import { Search, Filter, Briefcase, MapPin, Building, Clock, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

const STATIC_OPPORTUNITIES = [
  {
    id: 'opp-1',
    type: 'internship',
    title: 'Cloud DevOps & SRE Intern',
    company: 'Tata Consultancy Services',
    location: 'Bengaluru, India (Hybrid)',
    stipend: '₹28,000 / month',
    duration: '6 Months',
    workMode: 'Hybrid',
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
    posted: '2 days ago',
  },
  {
    id: 'opp-2',
    type: 'internship',
    title: 'Machine Learning Research Intern',
    company: 'Infosys Innovation Labs',
    location: 'Hyderabad, India (Remote)',
    stipend: '₹32,000 / month',
    duration: '3 Months',
    workMode: 'Remote',
    skills: ['Python', 'PyTorch', 'Computer Vision', 'FastAPI'],
    posted: '1 day ago',
  },
  {
    id: 'opp-3',
    type: 'job',
    title: 'Associate Software Engineer (Graduate 2026)',
    company: 'Cognizant Technology Solutions',
    location: 'Pune / Chennai',
    stipend: '₹6.5 - 8.5 LPA',
    duration: 'Full-time',
    workMode: 'On-site',
    skills: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
    posted: '3 days ago',
  },
  {
    id: 'opp-4',
    type: 'project',
    title: 'Decentralized Micro-Grid Energy Trading',
    company: 'Schneider Electric Labs',
    location: 'Virtual Workspace',
    stipend: 'Certificate + Stipend ₹15,000',
    duration: '8 Weeks',
    workMode: 'Remote',
    skills: ['Smart Contracts', 'Node.js', 'Solidity', 'Web3'],
    posted: 'Just now',
  },
  {
    id: 'opp-5',
    type: 'job',
    title: 'Frontend React UI Engineer',
    company: 'Zomato Engineering',
    location: 'Gurugram, India',
    stipend: '₹9.0 - 12.0 LPA',
    duration: 'Full-time',
    workMode: 'Hybrid',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Redux'],
    posted: '4 days ago',
  },
  {
    id: 'opp-6',
    type: 'internship',
    title: 'Cybersecurity Threat Analyst Intern',
    company: 'Wipro Cyber Defense Center',
    location: 'Noida, India',
    stipend: '₹22,000 / month',
    duration: '6 Months',
    workMode: 'On-site',
    skills: ['SIEM', 'Network Security', 'Wireshark', 'Python'],
    posted: '5 days ago',
  },
];

export default function PublicOpportunitiesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedType, setSelectedType] = useState('all');
  const [selectedMode, setSelectedMode] = useState('all');
  const user = useSelector(selectCurrentUser);

  const filteredItems = useMemo(() => {
    return STATIC_OPPORTUNITIES.filter((item) => {
      const matchesSearch =
        !searchTerm.trim() ||
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesType = selectedType === 'all' || item.type === selectedType;
      const matchesMode = selectedMode === 'all' || item.workMode.toLowerCase() === selectedMode.toLowerCase();

      return matchesSearch && matchesType && matchesMode;
    });
  }, [searchTerm, selectedType, selectedMode]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Page Header */}
      <div>
        <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
          Public Marketplace
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl dark:text-white">
          Explore Live Career Opportunities
        </h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-ink-400">
          Browse verified corporate internships, graduate jobs, and challenge projects across India.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-ink-800 dark:bg-ink-900">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-ink-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by role, company, or tech stack..."
            className="w-full rounded-xl border border-ink-200 bg-ink-50/50 pl-9 pr-3 py-2 text-xs outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs text-ink-700 outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <option value="all">All Types</option>
            <option value="internship">Internships</option>
            <option value="job">Full-Time Jobs</option>
            <option value="project">Live Projects</option>
          </select>

          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs text-ink-700 outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <option value="all">All Modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on-site">On-site</option>
          </select>
        </div>
      </div>

      {/* Opportunity Listings Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((opp) => (
          <div
            key={opp.id}
            className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-700 dark:bg-primary-950 dark:text-primary-300">
                  {opp.type}
                </span>
                <span className="text-[11px] font-medium text-ink-400">{opp.posted}</span>
              </div>

              <h2 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white line-clamp-1">
                {opp.title}
              </h2>

              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-ink-700 dark:text-ink-300">
                <Building size={14} className="text-ink-400" />
                {opp.company}
              </p>

              <div className="mt-2 space-y-1 text-xs text-ink-500 dark:text-ink-400">
                <div className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-ink-400" />
                  <span>{opp.location}</span>
                </div>
                <div className="flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                  <Briefcase size={13} />
                  <span>{opp.stipend} · {opp.duration}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {opp.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-ink-100 dark:border-ink-800 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <ShieldCheck size={14} /> Verified Employer
              </span>

              {user ? (
                <Link
                  to={opp.type === 'job' ? `/jobs` : `/internships`}
                  className="inline-flex items-center gap-1 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-primary-700"
                >
                  Apply in Dashboard <ArrowRight size={13} />
                </Link>
              ) : (
                <Link
                  to={`/login?redirect=/opportunities`}
                  className="inline-flex items-center gap-1 rounded-lg bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-ink-800 dark:bg-accent-600 dark:hover:bg-accent-700"
                >
                  Sign in to Apply <ArrowRight size={13} />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-ink-500 dark:border-ink-800 dark:text-ink-400">
          <p className="text-sm font-medium">No opportunities matched your search criteria.</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedType('all');
              setSelectedMode('all');
            }}
            className="mt-2 text-xs text-primary-600 underline font-semibold"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
