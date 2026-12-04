import { Star, GitCommit, AlertCircle, Users } from 'lucide-react';
import { useGetGithubSummaryQuery } from './projectApi';
import DashboardCard from '../../components/DashboardCard';

export default function GithubPanel({ project, canAccess = false }) {
  const repoUrl = project.githubRepoUrl || project.repoUrl;
  const { data, isLoading, isError } = useGetGithubSummaryQuery(project._id, {
    skip: !repoUrl || !canAccess,
  });

  if (!canAccess) {
    return <p className="rounded-xl border border-ink-100 bg-paper p-5 text-sm text-ink-500">GitHub activity is available to project team members.</p>;
  }

  if (!repoUrl) {
    return <p className="text-ink-500">No GitHub repository linked to this project yet.</p>;
  }

  if (isLoading) return <p className="text-ink-500">Loading GitHub data…</p>;
  if (isError || !data) return <p className="text-red-600">Could not load GitHub data for this repository.</p>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DashboardCard label="Stars" value={data.stars} icon={Star} accent="amber" />
        <DashboardCard label="Open issues" value={data.openIssues} icon={AlertCircle} accent="ink" />
        <DashboardCard label="Contributors" value={data.contributors?.length || 0} icon={Users} accent="teal" />
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-semibold text-ink-700">Recent commits</h3>
        <div className="space-y-2">
          {(data.recentCommits || []).map((commit) => (
            <div key={commit.sha} className="flex items-start gap-3 rounded-card border border-ink-100 bg-paper p-3 text-sm">
              <GitCommit size={16} className="mt-0.5 text-ink-300" />
              <div>
                <p className="text-ink-900">{commit.message}</p>
                <p className="text-xs text-ink-300">
                  {commit.author} · {commit.sha} · {new Date(commit.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}