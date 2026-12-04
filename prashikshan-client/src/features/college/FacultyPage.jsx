import { useMemo, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Check,
  Copy,
  HeartHandshake,
  Mail,
  Plus,
  Search,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { useListFacultyQuery, useInviteFacultyMutation, useRemoveFacultyMutation } from './collegeApi';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/Button';
import { SkeletonTable } from '../../components/ui/Skeleton';
import Toast from '../../components/ui/Toast';

const FACULTY_ROLES = [
  { value: 'mentor', label: 'Mentor', icon: HeartHandshake, badge: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300' },
  { value: 'trainer', label: 'Trainer', icon: BookOpen, badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' },
  { value: 'placement_officer', label: 'Placement Officer', icon: Briefcase, badge: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300' },
];

export default function FacultyPage() {
  const { user } = useAuth();
  const collegeId = user?.college;

  const { data, isLoading } = useListFacultyQuery({ id: collegeId }, { skip: !collegeId });
  const [inviteFaculty, { isLoading: inviting, error }] = useInviteFacultyMutation();
  const [removeFaculty] = useRemoveFacultyMutation();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', role: 'mentor' });

  const faculty = data?.data || [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faculty.filter((f) => {
      if (roleFilter !== 'all' && f.role !== roleFilter) return false;
      if (!q) return true;
      const fullName = `${f.firstName || ''} ${f.lastName || ''}`.toLowerCase();
      return fullName.includes(q) || (f.email || '').toLowerCase().includes(q);
    });
  }, [faculty, search, roleFilter]);

  if (!collegeId) return <p className="text-sm text-ink-400">No college linked to your account yet.</p>;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await inviteFaculty({ id: collegeId, ...form }).unwrap();
      setForm({ email: '', firstName: '', lastName: '', role: 'mentor' });
      setDrawerOpen(false);
      setToastMsg({ type: 'success', message: 'Invitation sent — they will receive a set-password email.' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Invite failed.' });
    }
  };

  const handleRemove = async (member) => {
    try {
      await removeFaculty({ id: collegeId, userId: member.id || member._id }).unwrap();
      setToastMsg({ type: 'success', message: `Deactivated ${member.firstName} ${member.lastName}` });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not deactivate faculty member' });
    }
  };

  const handleCopyEmail = (id, email) => {
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-violet-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-violet-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
            Institutional Staff
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Faculty &amp; Placement Coordinators
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Manage faculty mentors, trainers, and placement officers with role-scoped permissions.
          </p>
        </div>

        <Button variant="primary" size="sm" icon={Plus} onClick={() => setDrawerOpen(true)}>
          Invite Faculty
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className="w-full rounded-xl border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { value: 'all', label: `All (${faculty.length})` },
            ...FACULTY_ROLES.map((r) => ({
              value: r.value,
              label: `${r.label} (${faculty.filter((f) => f.role === r.value).length})`,
            })),
          ].map((pill) => (
            <button
              key={pill.value}
              type="button"
              onClick={() => setRoleFilter(pill.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                roleFilter === pill.value
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonTable rows={4} cols={4} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
          <UserCheck size={30} className="mx-auto text-ink-400" />
          <p className="mt-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
            No matching faculty members
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Invite a Mentor, Trainer, or Placement Officer to collaborate on your campus portal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f) => {
            const meta = FACULTY_ROLES.find((r) => r.value === f.role) || FACULTY_ROLES[0];
            const RoleIcon = meta.icon;
            const fid = f.id || f._id;
            return (
              <article
                key={fid}
                className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={`${f.firstName} ${f.lastName}`} src={f.profile?.avatar} size={40} />
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-ink-900 dark:text-white">
                        {f.firstName} {f.lastName}
                      </h2>
                      <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badge}`}>
                        <RoleIcon size={11} /> {meta.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-ink-50/70 px-3 py-2 text-xs text-ink-600 dark:bg-ink-950/40 dark:text-ink-300">
                  <span className="flex items-center gap-1.5 truncate">
                    <Mail size={12} className="shrink-0 text-ink-400" />
                    <span className="truncate">{f.email}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyEmail(fid, f.email)}
                    className="shrink-0 text-ink-400 hover:text-primary-600"
                    title="Copy email"
                  >
                    {copiedId === fid ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                  </button>
                </div>

                <div className="mt-3 flex justify-end border-t border-ink-100 pt-3 dark:border-ink-800">
                  <button
                    type="button"
                    onClick={() => handleRemove(f)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                  >
                    <UserMinus size={13} /> Deactivate
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Invite Faculty Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-5 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                Invite Faculty Member
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="rounded-lg p-1 text-ink-400 hover:bg-ink-100">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">First Name *</label>
                  <input
                    required
                    value={form.firstName}
                    onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                    placeholder="Priya"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">Last Name *</label>
                  <input
                    required
                    value={form.lastName}
                    onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                    placeholder="Nair"
                    className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">Institutional Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="faculty@college.edu"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                >
                  {FACULTY_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {error.data?.message || 'Invite failed.'}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={inviting}>
                  {inviting ? 'Sending Invite…' : 'Send Invite'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
