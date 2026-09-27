import { useState } from 'react';
import { useSkillGapMutation } from './aiApi';
import { useGetJobsQuery } from '../jobs/jobApi';
import Button from '../../components/Button';

export default function SkillGapAnalysis() {
  const [targetId, setTargetId] = useState('');
  const [skillGap, { data, isLoading, error }] = useSkillGapMutation();
  const { data: jobs } = useGetJobsQuery({ limit: 50 });

  const handleAnalyze = (e) => {
    e.preventDefault();
    skillGap({ targetType: 'Job', targetId });
  };

  const result = data?.data;

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold text-ink-900">Skill Gap Analysis</h2>
      <p className="mb-4 text-sm text-ink-500">See how your skills match up against a specific job.</p>

      <form onSubmit={handleAnalyze} className="mb-6 flex gap-3">
        <select
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          required
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        >
          <option value="">Select a job…</option>
          {(jobs?.items || []).map((item) => (
            <option key={item._id} value={item._id}>
              {item.title}
            </option>
          ))}
        </select>
        <Button type="submit" variant="accent" disabled={!targetId || isLoading}>
          {isLoading ? 'Analyzing…' : 'Analyze'}
        </Button>
      </form>

      {error && <p className="text-sm text-red-600">{error.data?.message || 'Could not run analysis.'}</p>}

      {result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-card bg-teal-100 px-4 py-2 text-center text-teal-600">
              <p className="font-display text-2xl font-semibold">{result.matchScore}%</p>
              <p className="text-xs">Match score</p>
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-teal-600">Matched skills</h3>
            <div className="flex flex-wrap gap-2">
              {result.matchedSkills.map((s) => (
                <span key={s} className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs text-teal-600">{s}</span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-amber-600">Missing skills</h3>
            <div className="flex flex-wrap gap-2">
              {result.missingSkills.map((s) => (
                <span key={s} className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-600">{s}</span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink-900">Suggested learning plan</h3>
            <ol className="list-inside list-decimal space-y-1 text-sm text-ink-700">
              {result.learningPlan.map((step, i) => <li key={i}>{step}</li>)}
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}