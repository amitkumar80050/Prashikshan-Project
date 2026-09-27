const STATUS_STYLES = {
  open: 'bg-teal-100 text-teal-600',
  closed: 'bg-ink-100 text-ink-500',
  pending: 'bg-amber-100 text-amber-600',
  verified: 'bg-teal-100 text-teal-600',
  rejected: 'bg-red-100 text-red-600',
  applied: 'bg-ink-100 text-ink-700',
  shortlisted: 'bg-amber-100 text-amber-600',
  offered: 'bg-teal-100 text-teal-600',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-ink-100 text-ink-500';
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}
