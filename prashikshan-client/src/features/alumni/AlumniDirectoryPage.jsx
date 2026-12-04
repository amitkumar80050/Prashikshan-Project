import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Users,
  Search,
  Filter,
  Briefcase,
  Sparkles,
  UserCheck,
  Building2,
  GraduationCap,
  MessageSquare,
  Award,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import Button from '../../components/Button';
import DirectoryCard from './components/DirectoryCard';
import { useGetAlumniDirectoryQuery } from './alumniApi';

export default function AlumniDirectoryPage() {
  const { user } = useSelector((state) => state.auth);

  // Filters state
  const [search, setSearch] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [industry, setIndustry] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [mentorshipAvailable, setMentorshipAvailable] = useState(false);
  const [referralsAvailable, setReferralsAvailable] = useState(false);
  const [page, setPage] = useState(1);

  const queryParams = {
    search: search || undefined,
    currentCompany: currentCompany || undefined,
    industry: industry || undefined,
    graduationYear: graduationYear || undefined,
    mentorshipAvailable: mentorshipAvailable ? true : undefined,
    referralsAvailable: referralsAvailable ? true : undefined,
    page,
    limit: 18,
  };

  const { data, isLoading, refetch } = useGetAlumniDirectoryQuery(queryParams);

  const profiles = data?.profiles || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleClearFilters = () => {
    setSearch('');
    setCurrentCompany('');
    setIndustry('');
    setGraduationYear('');
    setMentorshipAvailable(false);
    setReferralsAvailable(false);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-gradient-to-br from-indigo-950 via-slate-900 to-accent-950 p-6 text-white shadow-card dark:border-ink-800 sm:p-10">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-accent-300 backdrop-blur-md">
                <Users size={13} /> Prashikshan Alumni Network
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 backdrop-blur-md">
                Active & Verified Community
              </span>
            </div>

            <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
              Connect With Alumni Leaders & Mentors
            </h1>
            <p className="text-xs text-ink-300 sm:text-sm leading-relaxed max-w-xl">
              Bridge your academic journey with industry leaders. Request direct job referrals, book 1-on-1 mentorship sessions, and build lifelong professional relationships.
            </p>
          </div>

          {/* Quick Sub-navigation Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/alumni/referrals">
              <Button
                variant="accent"
                size="sm"
                className="text-xs flex items-center gap-1.5 shadow-md bg-accent-600 hover:bg-accent-700"
              >
                <Sparkles size={14} /> Job Referrals
              </Button>
            </Link>

            <Link to="/alumni/stories">
              <Button
                variant="secondary"
                size="sm"
                className="text-xs flex items-center gap-1.5 bg-white/10 text-white hover:bg-white/20 border-white/20"
              >
                <Award size={14} /> Success Stories
              </Button>
            </Link>

            <Link to="/alumni/connections">
              <Button
                variant="secondary"
                size="sm"
                className="text-xs flex items-center gap-1.5 bg-white/10 text-white hover:bg-white/20 border-white/20"
              >
                <UserPlus size={14} /> My Network
              </Button>
            </Link>

            <Link to="/alumni/profile/edit">
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-accent-400/40 text-accent-300 hover:bg-accent-400/10"
              >
                My Alumni Profile
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Main search input */}
          <div className="relative flex-1 min-w-[260px]">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by alumni name, current role, company, or skills..."
              className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 pl-10 pr-4 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          {/* Company filter */}
          <div className="w-44">
            <input
              type="text"
              value={currentCompany}
              onChange={(e) => {
                setCurrentCompany(e.target.value);
                setPage(1);
              }}
              placeholder="Company (Google, etc.)"
              className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 px-3.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          {/* Industry select */}
          <div className="w-44">
            <select
              value={industry}
              onChange={(e) => {
                setIndustry(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 px-3.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              <option value="">All Industries</option>
              <option value="Technology">Technology & Software</option>
              <option value="Cloud">Cloud & Infrastructure</option>
              <option value="Artificial Intelligence">AI & Machine Learning</option>
              <option value="FinTech">FinTech & Banking</option>
              <option value="Consulting">Consulting & Strategy</option>
              <option value="E-commerce">E-commerce</option>
            </select>
          </div>

          {/* Graduation Year */}
          <div className="w-36">
            <select
              value={graduationYear}
              onChange={(e) => {
                setGraduationYear(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 px-3.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              <option value="">Grad Year</option>
              {[2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016].map((yr) => (
                <option key={yr} value={yr}>
                  Class of {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3 dark:border-ink-800">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                setMentorshipAvailable(!mentorshipAvailable);
                setPage(1);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                mentorshipAvailable
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              <UserCheck size={13} />
              Open for Mentorship
            </button>

            <button
              onClick={() => {
                setReferralsAvailable(!referralsAvailable);
                setPage(1);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                referralsAvailable
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              <Sparkles size={13} />
              Provides Job Referrals
            </button>

            {(search || currentCompany || industry || graduationYear || mentorshipAvailable || referralsAvailable) && (
              <button
                onClick={handleClearFilters}
                className="text-xs font-bold text-accent-600 hover:underline dark:text-accent-400 ml-2"
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="text-xs font-semibold text-ink-500">
            Showing <span className="font-bold text-ink-900 dark:text-white">{profiles.length}</span> of {total} Alumni
          </div>
        </div>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-3xl border border-ink-100 bg-ink-100/50 p-6 dark:border-ink-800 dark:bg-ink-800/40"
            />
          ))}
        </div>
      ) : profiles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
          <Users size={48} className="mx-auto text-ink-300" />
          <h3 className="mt-4 font-display text-base font-bold text-ink-900 dark:text-white">
            No Alumni Found
          </h3>
          <p className="mt-1 text-xs text-ink-500 max-w-sm mx-auto">
            Try adjusting your search keywords, company name, or filters to find more alumni.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleClearFilters}
            className="mt-4 text-xs"
          >
            Clear All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => (
            <DirectoryCard
              key={profile._id}
              profile={profile}
              onConnectSuccess={() => refetch()}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="ghost"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-semibold text-ink-500 px-3">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
