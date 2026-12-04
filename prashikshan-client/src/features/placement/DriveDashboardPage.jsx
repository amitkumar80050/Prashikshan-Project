import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Plus,
  Search,
  Sparkles,
  Users,
  AlertCircle,
  X,
} from 'lucide-react';
import { useListDrivesQuery, useCreateDriveMutation } from './placementApi';
import StatsCard from '../../components/placement/StatsCard';
import DriveCard from '../../components/placement/DriveCard';
import Toast from '../../components/Toast';

export default function DriveDashboardPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [wizardOpen, setWizardOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const { data: drives = [], isLoading } = useListDrivesQuery();
  const [createDrive, { isLoading: creating }] = useCreateDriveMutation();

  const [form, setForm] = useState({
    title: '',
    academicYear: '2026-27',
    mode: 'hybrid',
    venue: 'Main Placement Auditorium / Virtual',
    driveDate: '',
    openAt: '',
    closeAt: '',
    minCgpa: 6.5,
    maxBacklogs: 0,
    placementPolicy: 'single_offer',
    allowedBranches: ['CSE', 'IT', 'ECE'],
    status: 'live',
  });

  const filteredDrives = useMemo(() => {
    return drives.filter((d) => {
      const matchStatus = statusFilter === 'all' || d.status === statusFilter;
      const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [drives, statusFilter, search]);

  const kpis = useMemo(() => {
    const live = drives.filter((d) => d.status === 'live').length;
    const companies = drives.reduce((s, d) => s + (d.metrics?.companyCount || d.attachedCompanies?.length || 0), 0);
    const applications = drives.reduce((s, d) => s + (d.metrics?.totalApplications || 0), 0);
    const offers = drives.reduce((s, d) => s + (d.metrics?.offers || 0), 0);
    return { live, companies, applications, offers };
  }, [drives]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const created = await createDrive({
        title: form.title,
        academicYear: form.academicYear,
        mode: form.mode,
        venue: form.venue,
        driveDate: form.driveDate || undefined,
        registrationWindow: {
          openAt: form.openAt || undefined,
          closeAt: form.closeAt || undefined,
        },
        eligibilityRules: {
          minCgpa: Number(form.minCgpa),
          maxBacklogs: Number(form.maxBacklogs),
          placementPolicy: form.placementPolicy,
          allowedBranches: form.allowedBranches,
        },
        status: form.status,
      }).unwrap();
      setWizardOpen(false);
      setForm((prev) => ({ ...prev, title: '' }));
      setToast({ message: `Placement drive "${created.title}" created!`, type: 'success' });
      navigate(`/placement/drives/${created._id}`);
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not create placement drive', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-200/80 bg-gradient-to-r from-primary-600/10 via-indigo-500/5 to-transparent p-6 dark:border-ink-800">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            Module 19 · Placement Operations Center
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Campus Placement Drives
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Coordinate drives, partner companies, deterministic eligibility rules, interviews, and offers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/placement/reports')}
            className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
          >
            View Reports
          </button>
          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700"
          >
            <Plus size={16} /> Create Placement Drive
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Live Drives" value={kpis.live} subtitle={`${drives.length} total drives`} icon={Briefcase} tone="primary" />
        <StatsCard label="Partner Companies" value={kpis.companies} subtitle="Registered across drives" icon={Building2} tone="violet" />
        <StatsCard label="Drive Applications" value={kpis.applications} subtitle="Verified student enrollments" icon={Users} tone="amber" />
        <StatsCard label="Offers Released" value={kpis.offers} subtitle="Policy-checked selections" icon={CheckCircle2} tone="emerald" />
      </div>

      {drives.length === 0 && !isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={18} />
            <span>No placement drives created yet for your college. Launch your first drive to start onboarding partner companies.</span>
          </div>
          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Launch First Drive
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search placement drives..."
            className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-900 focus:border-primary-500 focus:outline-none dark:border-ink-800 dark:bg-ink-900 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'live', 'upcoming', 'draft', 'closed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === st
                  ? 'bg-primary-600 text-white'
                  : 'border border-ink-200 bg-white text-ink-600 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredDrives.map((drive) => (
            <DriveCard
              key={drive._id}
              drive={drive}
              onSelect={(d) => navigate(`/placement/drives/${d._id}`)}
              onOpen={(d) => navigate(`/placement/drives/${d._id}`)}
            />
          ))}
        </div>
      )}

      {/* Drive Creation Wizard Drawer */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink-950/40 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4 dark:border-ink-800">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-primary-600" />
                <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                  Create Placement Drive
                </h2>
              </div>
              <button type="button" onClick={() => setWizardOpen(false)} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex-1 space-y-4 overflow-y-auto p-6">
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Drive Title *</span>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Winter Campus Recruitment Drive 2026"
                  className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Academic Cycle</span>
                  <input
                    value={form.academicYear}
                    onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Mode</span>
                  <select
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="hybrid">Hybrid</option>
                    <option value="on-campus">On-Campus</option>
                    <option value="virtual">Virtual</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Venue / Link</span>
                <input
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Registration Opens</span>
                  <input
                    type="date"
                    value={form.openAt}
                    onChange={(e) => setForm({ ...form, openAt: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Registration Closes</span>
                  <input
                    type="date"
                    value={form.closeAt}
                    onChange={(e) => setForm({ ...form, closeAt: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3.5 py-2.5 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Min CGPA</span>
                  <input
                    type="number"
                    step="0.1"
                    value={form.minCgpa}
                    onChange={(e) => setForm({ ...form, minCgpa: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Max Backlogs</span>
                  <input
                    type="number"
                    value={form.maxBacklogs}
                    onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Initial Status</span>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="mt-1.5 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="live">Live</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="draft">Draft</option>
                  </select>
                </label>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 disabled:opacity-60"
                >
                  {creating ? 'Creating Drive...' : 'Create Placement Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
