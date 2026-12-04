import { useNavigate } from 'react-router-dom';
import { Calendar, Video } from 'lucide-react';
import Dropdown from './Dropdown';
import { useListMeetingsQuery } from '../../features/meetings/meetingsApi';

export default function CalendarDropdown() {
  const { data, isLoading } = useListMeetingsQuery();
  const navigate = useNavigate();

  const now = new Date();
  const upcoming = (data?.data || [])
    .filter((m) => m.status === 'scheduled' && new Date(m.scheduledAt) >= now)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    .slice(0, 5);

  return (
    <Dropdown
      ariaLabel="Upcoming meetings and schedule"
      trigger={
        <span className="flex items-center text-ink-600 dark:text-ink-300">
          <Calendar size={18} />
        </span>
      }
    >
      <div className="flex items-center justify-between border-b border-ink-100 px-4 py-3 dark:border-ink-800">
        <span className="text-xs font-bold uppercase tracking-wider text-ink-900 dark:text-white">Upcoming</span>
        <button
          type="button"
          onClick={() => navigate('/calendar')}
          className="text-xs font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          View calendar
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto">
        {isLoading && <div className="px-4 py-6 text-center text-sm text-ink-400">Loading…</div>}
        {!isLoading && upcoming.length === 0 && (
          <div className="px-4 py-6 text-center text-sm text-ink-400">No upcoming meetings</div>
        )}
        {upcoming.map((m) => (
          <div key={m._id} className="border-b border-ink-50 px-4 py-3 text-sm last:border-0 dark:border-ink-800">
            <p className="font-medium text-ink-900 dark:text-white">{m.title}</p>
            <p className="mt-0.5 text-xs text-ink-400">
              {new Date(m.scheduledAt).toLocaleString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            {m.joinUrl && (
              <a
                href={m.joinUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline dark:text-primary-400"
              >
                <Video size={12} /> Join meeting
              </a>
            )}
          </div>
        ))}
      </div>
    </Dropdown>
  );
}
