import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { useGetRecommendedInternshipsQuery, useGetRecommendedJobsQuery } from '../ai/aiApi';

export default function RecommendedForYouWidget() {
  const { data: internshipData } = useGetRecommendedInternshipsQuery({ limit: 3 });
  const { data: jobData } = useGetRecommendedJobsQuery({ limit: 3 });

  const combined = [
    ...(internshipData?.data || []).map((r) => ({ ...r, kind: 'internship', path: `/internships/${r.target._id}` })),
    ...(jobData?.data || []).map((r) => ({ ...r, kind: 'job', path: `/jobs/${r.target._id}` })),
  ]
    .sort((a, b) => b.aiRankScore - a.aiRankScore)
    .slice(0, 4);

  if (combined.length === 0) return null;

  return (
    <div className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
      <h3 className="mb-3 flex items-center gap-1.5 font-display text-sm font-semibold text-ink-700">
        <Sparkles size={16} className="text-amber-600" /> Recommended for you
      </h3>
      <div className="space-y-2">
        {combined.map((r) => (
          <Link
            key={r.target._id}
            to={r.path}
            className="flex items-center justify-between rounded-card px-2 py-2 text-sm hover:bg-ink-50"
          >
            <div>
              <p className="text-ink-900">{r.target.title}</p>
              <p className="text-xs text-ink-300 capitalize">{r.kind}</p>
            </div>
            <span className="rounded-full bg-teal-100 px-2 py-0.5 text-xs text-teal-600">{r.aiRankScore}%</span>
          </Link>
        ))}
      </div>
    </div>
  );
}