import { Video, Phone, MapPin } from 'lucide-react';
import { useGetUpcomingInterviewsQuery } from './jobApi';

const MODE_ICON = { online: Video, phone: Phone, onsite: MapPin };

export default function UpcomingInterviewsWidget() {
  const { data: interviews = [], isLoading } = useGetUpcomingInterviewsQuery();

  if (isLoading) return null;
  if (interviews.length === 0) return null;

  return (
    <div className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
      <h3 className="mb-3 font-display text-sm font-semibold text-ink-700">Upcoming interviews</h3>
      <div className="space-y-2">
        {interviews.map((interview) => {
          const Icon = MODE_ICON[interview.mode] || Video;
          return (
            <div key={interview._id} className="flex items-center gap-3 text-sm">
              <Icon size={16} className="text-amber-600" />
              <span className="text-ink-900">{interview.round}</span>
              <span className="ml-auto text-ink-300">{new Date(interview.scheduledAt).toLocaleString()}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}