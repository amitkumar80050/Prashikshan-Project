import { useState } from 'react';
import {
  Users,
  CheckCircle2,
  XCircle,
  Search,
  Award,
  Sparkles,
  Loader2,
  FileCheck,
  Check,
} from 'lucide-react';
import Button from '../../../components/Button';
import {
  useGetEventRegistrationsQuery,
  useMarkAttendanceMutation,
  useIssueCertificatesMutation,
} from '../eventsApi';

export default function AttendancePanel({ eventId, event }) {
  const { data, isLoading, refetch } = useGetEventRegistrationsQuery(eventId);
  const [markAttendance, { isLoading: isUpdating }] = useMarkAttendanceMutation();
  const [issueCertificates, { isLoading: isIssuing }] = useIssueCertificatesMutation();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const registrations = data?.data || [];

  // Filter attendees
  const filtered = registrations.filter((reg) => {
    const user = reg.user || {};
    const name = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
    const email = (user.email || '').toLowerCase();
    const matchesSearch =
      !search.trim() ||
      name.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || reg.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalRegistered = registrations.length;
  const totalAttended = registrations.filter((r) => r.status === 'attended').length;
  const totalAbsent = registrations.filter((r) => r.status === 'absent').length;
  const totalCerts = registrations.filter((r) => r.certificate).length;

  const handleToggleAttendance = async (userId, currentStatus) => {
    setFeedbackMsg(null);
    const nextStatus = currentStatus === 'attended' ? 'absent' : 'attended';
    try {
      await markAttendance({
        id: eventId,
        attendees: [{ userId, status: nextStatus }],
      }).unwrap();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.data?.message || 'Failed to update attendance' });
    }
  };

  const handleMarkAllPresent = async () => {
    if (!window.confirm('Mark all currently registered attendees as attended?')) return;
    setFeedbackMsg(null);
    const updates = registrations.map((r) => ({
      userId: r.user?._id,
      status: 'attended',
    }));
    try {
      await markAttendance({ id: eventId, attendees: updates }).unwrap();
      setFeedbackMsg({ type: 'success', text: 'All attendees marked as attended!' });
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.data?.message || 'Bulk attendance failed' });
    }
  };

  const handleIssueCertificates = async () => {
    if (
      !window.confirm(
        'Issue verifiable participation certificates to all attended participants?'
      )
    )
      return;
    setFeedbackMsg(null);
    try {
      const res = await issueCertificates(eventId).unwrap();
      setFeedbackMsg({
        type: 'success',
        text: res.message || 'Certificates successfully generated and dispatched!',
      });
      refetch();
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to generate certificates',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-ink-100 bg-paper p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs font-medium text-ink-500">Total Registered</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            {totalRegistered}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 dark:border-emerald-900/30 dark:bg-emerald-950/20">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Attended (Present)
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-800 dark:text-emerald-300">
            {totalAttended}
          </p>
        </div>

        <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 dark:border-rose-900/30 dark:bg-rose-950/20">
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">Absent</p>
          <p className="mt-1 font-display text-2xl font-bold text-rose-800 dark:text-rose-300">
            {totalAbsent}
          </p>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4 dark:border-amber-900/30 dark:bg-amber-950/20">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            Certificates Issued
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-800 dark:text-amber-300">
            {totalCerts}
          </p>
        </div>
      </div>

      {/* Controls & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Search & Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px]">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              type="text"
              placeholder="Search attendee by name/email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-ink-100 bg-paper py-1.5 pl-8 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-ink-100 bg-paper p-1 dark:border-ink-800 dark:bg-ink-900">
            {['all', 'registered', 'attended', 'absent'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-accent-600 text-white'
                    : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleMarkAllPresent}
            disabled={isUpdating || totalRegistered === 0}
            className="inline-flex items-center gap-1.5 text-xs"
          >
            <Check size={14} /> Mark All Present
          </Button>

          {event?.certificateEligible && (
            <Button
              variant="accent"
              size="sm"
              onClick={handleIssueCertificates}
              disabled={isIssuing || totalAttended === 0}
              className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs shadow-sm"
            >
              {isIssuing ? (
                <>
                  <Loader2 size={14} className="animate-spin" /> Issuing...
                </>
              ) : (
                <>
                  <Award size={14} /> Issue Certificates ({totalAttended - totalCerts} pending)
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`rounded-xl p-3 text-xs font-medium ${
            feedbackMsg.type === 'error'
              ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}

      {/* Attendees Table */}
      <div className="overflow-hidden rounded-2xl border border-ink-100 bg-paper shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-ink-100 bg-ink-50/50 uppercase tracking-wider text-ink-500 dark:border-ink-800 dark:bg-ink-900/50">
              <tr>
                <th className="px-4 py-3">Attendee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Registered At</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Certificate</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-ink-400">
                    <Loader2 size={20} className="mx-auto animate-spin" />
                    <p className="mt-2">Loading attendee registrations...</p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-ink-400">
                    No attendees match the criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((reg) => {
                  const user = reg.user || {};
                  const isPresent = reg.status === 'attended';
                  const isAbsent = reg.status === 'absent';

                  return (
                    <tr
                      key={reg._id}
                      className="transition-colors hover:bg-ink-50/40 dark:hover:bg-ink-800/40"
                    >
                      {/* Name & Avatar */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="grid h-8 w-8 place-items-center rounded-full bg-accent-100 text-xs font-bold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt=""
                                className="h-full w-full rounded-full object-cover"
                              />
                            ) : (
                              (user.firstName?.[0] || 'U').toUpperCase()
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-ink-900 dark:text-white">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-[11px] text-ink-400">{user.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-4 py-3 capitalize text-ink-600 dark:text-ink-400">
                        {user.role?.replace(/_/g, ' ') || 'Student'}
                      </td>

                      {/* Registered Date */}
                      <td className="px-4 py-3 text-ink-500">
                        {new Date(reg.registeredAt).toLocaleDateString()}
                      </td>

                      {/* Status Chip */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            isPresent
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : isAbsent
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                          }`}
                        >
                          {isPresent && <CheckCircle2 size={12} />}
                          {isAbsent && <XCircle size={12} />}
                          {reg.status}
                        </span>
                      </td>

                      {/* Certificate */}
                      <td className="px-4 py-3">
                        {reg.certificate ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            <FileCheck size={13} /> {reg.certificate.certificateNumber || 'Issued'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-ink-400">—</span>
                        )}
                      </td>

                      {/* Quick Toggle Action */}
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleToggleAttendance(user._id, reg.status)}
                          disabled={isUpdating}
                          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                            isPresent
                              ? 'border border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/30'
                              : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
                          }`}
                        >
                          {isPresent ? 'Mark Absent' : 'Mark Present'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
