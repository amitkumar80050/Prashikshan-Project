import { Sparkles, MessageCircle, Mic } from 'lucide-react';
import DashboardCard from '../../components/DashboardCard';
import ChartCard from '../../components/charts/ChartCard';
import { useGetAiReportsQuery } from './analyticsApi';

export default function AiReportsDashboard() {
  const { data, isLoading } = useGetAiReportsQuery();

  if (isLoading) return <p className="text-ink-500">Loading AI feature reports…</p>;
  if (!data) return null;

  const { summary, chatVolumeTrend, interviewSessionStatus } = data;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-semibold text-ink-900">AI Feature Reports</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard label="Chatbot messages" value={summary.totalChatMessages} icon={MessageCircle} accent="ink" />
        <DashboardCard label="Interview sessions" value={summary.totalInterviewSessions} icon={Mic} accent="amber" />
        <DashboardCard
          label="Avg. interview score"
          value={summary.avgInterviewScore != null ? `${summary.avgInterviewScore}/10` : '—'}
          icon={Sparkles}
          accent="teal"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="AI chatbot messages per day" type="line" data={chatVolumeTrend} />
        <ChartCard title="Interview simulator sessions" type="doughnut" data={interviewSessionStatus} />
      </div>
    </div>
  );
}