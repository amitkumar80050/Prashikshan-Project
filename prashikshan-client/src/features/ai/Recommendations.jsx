import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, GraduationCap, Users, FolderKanban, Sparkles } from 'lucide-react';
import {
  useGetRecommendedInternshipsQuery,
  useGetRecommendedJobsQuery,
  useGetRecommendedMentorsQuery,
  useGetRecommendedProjectsQuery,
} from './aiApi';

const CATEGORIES = [
  { key: 'internships', label: 'Internships', icon: Briefcase },
  { key: 'jobs', label: 'Jobs', icon: GraduationCap },
  { key: 'mentors', label: 'Mentors', icon: Users },
  { key: 'projects', label: 'Projects', icon: FolderKanban },
];

export default function Recommendations() {
  const [category, setCategory] = useState('internships');

  const internships = useGetRecommendedInternshipsQuery(undefined, { skip: category !== 'internships' });
  const jobs = useGetRecommendedJobsQuery(undefined, { skip: category !== 'jobs' });
  const mentors = useGetRecommendedMentorsQuery(undefined, { skip: category !== 'mentors' });
  const projects = useGetRecommendedProjectsQuery(undefined, { skip: category !== 'projects' });

  const activeQuery = { internships, jobs, mentors, projects }[category];
  const items = activeQuery.data?.data || [];

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold text-ink-900">AI Recommendations</h2>
      <p className="mb-4 text-sm text-ink-500">Matched to your skills and profile.</p>

      <div className="mb-4 flex gap-2">
        {CATEGORIES.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setCategory(key)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${
              category === key ? 'bg-ink-900 text-paper' : 'bg-ink-50 text-ink-700'
            }`}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      {activeQuery.isLoading ? (
        <p className="text-ink-500">Finding matches…</p>
      ) : (
        <div className="space-y-3">
          {category === 'internships' &&
            items.map(({ target, aiRankScore }) => (
              <RecCard
                key={target._id}
                title={target.title}
                subtitle={target.companyId?.name}
                score={aiRankScore}
                to={`/internships/${target._id}`}
              />
            ))}
          {category === 'jobs' &&
            items.map(({ target, aiRankScore }) => (
              <RecCard
                key={target._id}
                title={target.title}
                subtitle={target.companyId?.name}
                score={aiRankScore}
                to={`/jobs/${target._id}`}
              />
            ))}
          {category === 'mentors' &&
            items.map(({ mentor, matchScore }) => (
              <RecCard
                key={mentor._id}
                title={mentor.userId?.name}
                subtitle={(mentor.expertise || []).join(', ')}
                score={matchScore}
              />
            ))}
          {category === 'projects' &&
            items.map(({ project, matchScore }) => (
              <RecCard
                key={project._id}
                title={project.title}
                subtitle={`${project.teamMemberIds?.length || 0} team member(s)`}
                score={matchScore}
                to={`/projects/${project._id}`}
              />
            ))}
          {items.length === 0 && <p className="text-ink-500">No recommendations available right now.</p>}
        </div>
      )}
    </div>
  );
}

function RecCard({ title, subtitle, score, to }) {
  const content = (
    <div className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card hover:border-ink-300">
      <div>
        <p className="font-medium text-ink-900">{title}</p>
        {subtitle && <p className="text-sm text-ink-500">{subtitle}</p>}
      </div>
      <span className="flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-1 text-xs text-teal-600">
        <Sparkles size={12} /> {score}%
      </span>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}