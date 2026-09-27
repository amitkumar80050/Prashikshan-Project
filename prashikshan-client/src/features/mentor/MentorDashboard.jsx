import { Users, Calendar, FolderKanban, Star } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import { useGetDashboardSummaryQuery } from './mentorApi';

export default function MentorDashboard() {
  const { data: response, isLoading } = useGetDashboardSummaryQuery();

  if (isLoading) return <p className="text-ink-500">Loading dashboard…</p>;
  if (!response) return null;

  const data = response.data || response;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Mentor Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardCard label="Mentees" value={data.totalMentees} icon={Users} accent="ink" />
        <DashboardCard label="Upcoming sessions" value={data.upcomingSessions} icon={Calendar} accent="amber" />
        <DashboardCard label="Active projects" value={data.activeProjects} icon={FolderKanban} accent="teal" />
        <DashboardCard label="Your rating" value={data.rating ? data.rating.toFixed(1) : '—'} icon={Star} accent="amber" />
      </div>
    </div>
  );
}