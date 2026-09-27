import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useGetProjectQuery } from './projectApi';
import StatusBadge from '../../components/StatusBadge';
import KanbanBoard from './KanbanBoard';
import TeamPanel from './TeamPanel';
import MilestonesPanel from './MilestonesPanel';
import GithubPanel from './GithubPanel';

const TABS = ['Board', 'Team', 'Milestones', 'GitHub'];

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { data: project, isLoading } = useGetProjectQuery(projectId);
  const [activeTab, setActiveTab] = useState('Board');

  if (isLoading) return <p className="text-ink-500">Loading project…</p>;
  if (!project) return null;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-900">{project.title}</h1>
          <p className="mt-1 text-sm text-ink-500">{project.description}</p>
        </div>
        <StatusBadge status={project.status} />
      </div>

      <div className="mb-6 flex gap-1 border-b border-ink-100">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === tab ? 'border-b-2 border-ink-900 text-ink-900' : 'text-ink-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Board' && <KanbanBoard project={project} />}
      {activeTab === 'Team' && <TeamPanel project={project} />}
      {activeTab === 'Milestones' && <MilestonesPanel project={project} />}
      {activeTab === 'GitHub' && <GithubPanel project={project} />}
    </div>
  );
}