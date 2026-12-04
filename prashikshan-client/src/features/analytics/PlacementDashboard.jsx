import { useMemo, useState } from 'react';
import { ArrowRight, BarChart3, BriefcaseBusiness, CalendarDays, CircleCheckBig, Filter, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import ExportButton from './components/ExportButton';

const drives = [
  { _id: 'drive-1', name: 'TCS CodeSprint Drive', company: 'TCS', status: 'live', date: '2026-11-10', eligible: 118, applications: 64, shortlisted: 18, offers: 8, interviewRounds: 2, location: 'Hybrid' },
  { _id: 'drive-2', name: 'Infosys Campus Connect', company: 'Infosys', status: 'scheduled', date: '2026-11-18', eligible: 92, applications: 51, shortlisted: 12, offers: 5, interviewRounds: 2, location: 'On-campus' },
  { _id: 'drive-3', name: 'Accenture Placement Sprint', company: 'Accenture', status: 'closed', date: '2026-10-22', eligible: 134, applications: 88, shortlisted: 26, offers: 14, interviewRounds: 3, location: 'Remote' },
];

const students = [
  { id: 's1', name: 'Aarav Mehta', dept: 'CSE', cgpa: 9.2, eligible: true, status: 'Eligible' },
  { id: 's2', name: 'Nisha Shah', dept: 'IT', cgpa: 8.9, eligible: true, status: 'Applied' },
  { id: 's3', name: 'Rohan Patel', dept: 'ECE', cgpa: 8.5, eligible: false, status: 'Ineligible' },
  { id: 's4', name: 'Meera Iyer', dept: 'CSE', cgpa: 9.4, eligible: true, status: 'Shortlisted' },
  { id: 's5', name: 'Kabir Singh', dept: 'ME', cgpa: 8.7, eligible: true, status: 'Interviewing' },
  { id: 's6', name: 'Ananya Pillai', dept: 'CSE', cgpa: 9.1, eligible: true, status: 'Offered' },
];

const metrics = [
  { label: 'Active drives', value: '3', icon: BriefcaseBusiness, tone: 'ink' },
  { label: 'Eligible students', value: '118', icon: Users, tone: 'teal' },
  { label: 'Applications', value: '203', icon: BarChart3, tone: 'amber' },
  { label: 'Offers issued', value: '27', icon: CircleCheckBig, tone: 'teal' },
];

function StatCard({ label, value, icon: Icon, tone = 'ink' }) {
  const tones = {
    ink: 'bg-ink-50 text-ink-900 dark:bg-ink-800 dark:text-white',
    teal: 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-200',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200',
  };

  return (
    <div className="rounded-card border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-ink-900 dark:text-white">{value}</p>
        </div>
        <div className={`rounded-card p-2.5 ${tones[tone]}`}><Icon size={18} /></div>
      </div>
    </div>
  );
}

function DriveCard({ drive, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(drive._id)}
      className={`w-full rounded-card border p-4 text-left transition-all ${selected ? 'border-violet-400 bg-violet-50 shadow-card dark:border-violet-500 dark:bg-violet-950/20' : 'border-ink-100 bg-white hover:border-ink-300 dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink-900 dark:text-white">{drive.name}</p>
          <p className="mt-1 text-xs text-ink-500">{drive.company} · {drive.location}</p>
        </div>
        <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
          {drive.status}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-ink-500">
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Applicants</p>
          <p className="mt-1 font-medium text-ink-900 dark:text-white">{drive.applications}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Shortlist</p>
          <p className="mt-1 font-medium text-ink-900 dark:text-white">{drive.shortlisted}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Offers</p>
          <p className="mt-1 font-medium text-ink-900 dark:text-white">{drive.offers}</p>
        </div>
      </div>
    </button>
  );
}

export default function PlacementDashboard() {
  const [selectedDriveId, setSelectedDriveId] = useState(drives[0]._id);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredDrives = useMemo(() => {
    return drives.filter((drive) => {
      const statusMatch = filter === 'all' || drive.status === filter;
      const searchMatch = !search || `${drive.name} ${drive.company}`.toLowerCase().includes(search.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [filter, search]);

  const activeDrive = filteredDrives.find((drive) => drive._id === selectedDriveId) || filteredDrives[0] || drives[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Placement operations</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink-900 dark:text-white">Placement officer dashboard</h1>
        </div>
        <div className="flex items-center gap-2.5">
          <ExportButton type="placements" />
          <Link to="/placement/drives" className="inline-flex items-center gap-2 rounded-card bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900">
            Open drive board <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <StatCard key={metric.label} label={metric.label} value={metric.value} icon={metric.icon} tone={metric.tone} />
        ))}
      </div>

      <div className="rounded-card border border-ink-100 bg-white p-4 shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="grid gap-3 md:grid-cols-[1fr_180px]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search drive or company"
              className="w-full rounded-xl border border-ink-100 bg-ink-50 py-2.5 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-violet-400 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>

          <label className="relative block">
            <Filter className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" size={15} />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="w-full appearance-none rounded-xl border border-ink-100 bg-ink-50 py-2.5 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-violet-400 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="all">All drives</option>
              <option value="live">Live</option>
              <option value="scheduled">Scheduled</option>
              <option value="closed">Closed</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          {filteredDrives.map((drive) => (
            <DriveCard key={drive._id} drive={drive} selected={activeDrive._id === drive._id} onSelect={setSelectedDriveId} />
          ))}
        </div>

        <div className="rounded-card border border-ink-100 bg-white p-5 shadow-card dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Selected drive</p>
              <h2 className="mt-1 text-xl font-semibold text-ink-900 dark:text-white">{activeDrive.name}</h2>
            </div>
            <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">
              {activeDrive.status}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-card border border-ink-100 bg-ink-50 p-3 dark:border-ink-800 dark:bg-ink-800/50">
              <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Eligibility</p>
              <p className="mt-1 text-lg font-semibold text-ink-900 dark:text-white">{activeDrive.eligible}</p>
            </div>
            <div className="rounded-card border border-ink-100 bg-ink-50 p-3 dark:border-ink-800 dark:bg-ink-800/50">
              <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Interviews</p>
              <p className="mt-1 text-lg font-semibold text-ink-900 dark:text-white">{activeDrive.shortlisted}</p>
            </div>
            <div className="rounded-card border border-ink-100 bg-ink-50 p-3 dark:border-ink-800 dark:bg-ink-800/50">
              <p className="text-[10px] uppercase tracking-[0.12em] text-ink-400">Offers</p>
              <p className="mt-1 text-lg font-semibold text-ink-900 dark:text-white">{activeDrive.offers}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-ink-500">
                <span>Application completion</span>
                <span>{Math.min(100, Math.round((activeDrive.applications / activeDrive.eligible) * 100))}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400" style={{ width: `${Math.min(100, Math.round((activeDrive.applications / activeDrive.eligible) * 100))}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-ink-500">
                <span>Offer conversion</span>
                <span>{Math.min(100, Math.round((activeDrive.offers / activeDrive.applications) * 100))}%</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" style={{ width: `${Math.min(100, Math.round((activeDrive.offers / activeDrive.applications) * 100))}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {['Eligible students', 'Applications', 'Interviews', 'Offers'].map((label) => (
              <Link key={label} to="/placement/drives" className="rounded-full border border-ink-100 bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-700 transition hover:border-violet-300 hover:text-violet-700 dark:border-ink-800 dark:bg-ink-800 dark:text-ink-200">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-card border border-ink-100 bg-white p-5 shadow-card dark:border-ink-800 dark:bg-ink-900">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-ink-900 dark:text-white">Eligible students</h3>
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-violet-700 dark:bg-violet-900/30 dark:text-violet-200">
              <Users size={12} /> {students.filter((item) => item.eligible).length} eligible
            </span>
          </div>

          <div className="space-y-2">
            {students.map((student) => (
              <div key={student.id} className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50/60 p-3 dark:border-ink-800 dark:bg-ink-800/40">
                <div>
                  <p className="text-sm font-medium text-ink-900 dark:text-white">{student.name}</p>
                  <p className="text-xs text-ink-500">{student.dept} · CGPA {student.cgpa}</p>
                </div>
                <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] ${student.eligible ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-200'}`}>
                  {student.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-ink-100 bg-white p-5 shadow-card dark:border-ink-800 dark:bg-ink-900">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-ink-900 dark:text-white">Interview & offer pipeline</h3>
            <CalendarDays size={16} className="text-ink-400" />
          </div>

          <div className="space-y-4">
            {[
              { label: 'Shortlisted', value: '18', tone: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-200' },
              { label: 'Interviewed', value: '13', tone: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-200' },
              { label: 'Selected', value: '9', tone: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200' },
              { label: 'Offers accepted', value: '7', tone: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-200' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-card border border-ink-100 bg-ink-50 p-3 dark:border-ink-800 dark:bg-ink-800/40">
                <span className="text-sm text-ink-600 dark:text-ink-300">{item.label}</span>
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${item.tone}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}