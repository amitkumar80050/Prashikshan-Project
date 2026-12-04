import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Briefcase, CheckCircle2, Compass, FolderKanban } from 'lucide-react';
import { useSkillGapMutation, useGetSkillGapRoadmapQuery } from './aiApi';
import { useGetJobsQuery } from '../jobs/jobApi';
import Timeline from '../../components/student/Timeline';
import Button from '../../components/Button';

export default function SkillGapAnalysis() {
  const [mode, setMode] = useState('role'); // 'role' | 'job'
  const [targetRole, setTargetRole] = useState('Full Stack Developer');
  const [targetId, setTargetId] = useState('');

  const [skillGap, { data, isLoading, error }] = useSkillGapMutation();
  const { data: latestRes } = useGetSkillGapRoadmapQuery();
  const { data: jobs } = useGetJobsQuery({ limit: 50 });

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (mode === 'job' && targetId) {
      skillGap({ targetType: 'Job', targetId });
    } else {
      skillGap({ targetType: 'Role', targetRole: targetRole.trim() || 'Full Stack Developer' });
    }
  };

  const result = data?.data || latestRes?.data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-white">
          AI Skill Gap Analysis &amp; Upskilling Roadmap
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Compare your verified skills against a target career role or live job posting to generate a phased roadmap.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode('role')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            mode === 'role'
              ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
              : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
          }`}
        >
          Target Career Role
        </button>
        <button
          type="button"
          onClick={() => setMode('job')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            mode === 'job'
              ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
              : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
          }`}
        >
          Specific Job Posting
        </button>
      </div>

      <form onSubmit={handleAnalyze} className="flex flex-col gap-3 sm:flex-row">
        {mode === 'role' ? (
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Full Stack Developer, Data Analyst, AI Engineer"
            className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        ) : (
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            required
            className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          >
            <option value="">Select a job…</option>
            {(jobs?.items || []).map((item) => (
              <option key={item._id} value={item._id}>
                {item.title}
              </option>
            ))}
          </select>
        )}

        <Button
          type="submit"
          variant="primary"
          size="sm"
          iconLeft={Compass}
          disabled={(mode === 'job' && !targetId) || isLoading}
          loading={isLoading}
        >
          {isLoading ? 'Analyzing…' : 'Generate Roadmap'}
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error.data?.message || 'Could not run analysis.'}
        </p>
      )}

      {result && (
        <div className="space-y-6 border-t border-ink-100 pt-5 dark:border-ink-800">
          {/* SkillMatrix Summary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-900 dark:bg-teal-950/20">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Readiness Score
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-teal-700 dark:text-teal-300">
                {result.matchScore}%
              </p>
              <p className="mt-1 text-xs text-teal-600 dark:text-teal-400">{result.targetRole}</p>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
              <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 size={14} /> Matched Skills ({result.matchedSkills?.length || 0})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(result.matchedSkills || []).map((s) => (
                  <span key={s} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
              <p className="mb-2 text-xs font-semibold text-amber-600">
                Missing / Focus Skills ({result.missingSkills?.length || 0})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(result.missingSkills || []).map((s) => (
                  <span key={s} className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-300">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Phased RoadmapTimeline */}
          {result.roadmap?.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-ink-900 dark:text-white">
                Phased Upskilling Roadmap
              </h3>
              <Timeline
                items={result.roadmap.map((step, idx) => ({
                  id: idx,
                  title: `${step.phase}: ${step.focus}`,
                  subtitle: step.duration,
                  description: (step.checkpoints || []).map((c) => `• ${c}`).join('\n'),
                  status: idx === 0 ? 'active' : 'pending',
                }))}
              />
            </div>
          )}

          {/* Actionable Linked Platform Recommendations */}
          {result.recommendations && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-ink-100 p-4 dark:border-ink-800 space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-600">
                  <BookOpen size={14} /> Linked Courses
                </h4>
                {(result.recommendations.courses || []).length === 0 ? (
                  <Link to="/learning/catalog" className="text-xs text-primary-600 hover:underline">
                    Browse Course Catalog →
                  </Link>
                ) : (
                  result.recommendations.courses.map((c, i) => (
                    <Link key={i} to={c.route || '/learning/catalog'} className="flex items-center justify-between rounded-lg bg-ink-50 p-2 text-xs hover:bg-primary-50 dark:bg-ink-800">
                      <span className="truncate font-medium">{c.title}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  ))
                )}
              </div>

              <div className="rounded-xl border border-ink-100 p-4 dark:border-ink-800 space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-600">
                  <FolderKanban size={14} /> Capstone Projects
                </h4>
                {(result.recommendations.projects || []).map((p, i) => (
                  <Link key={i} to={p.route || '/student/projects'} className="block rounded-lg bg-ink-50 p-2 text-xs hover:bg-violet-50 dark:bg-ink-800">
                    <p className="font-medium text-ink-900 dark:text-white">{p.title}</p>
                    <p className="mt-0.5 text-[11px] text-ink-500">{p.description}</p>
                  </Link>
                ))}
              </div>

              <div className="rounded-xl border border-ink-100 p-4 dark:border-ink-800 space-y-2">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-600">
                  <Briefcase size={14} /> Matched Internships
                </h4>
                {(result.recommendations.internships || []).length === 0 ? (
                  <Link to="/internships" className="text-xs text-teal-600 hover:underline">
                    Explore Internships →
                  </Link>
                ) : (
                  result.recommendations.internships.map((intern, i) => (
                    <Link key={i} to={intern.route || '/internships'} className="flex items-center justify-between rounded-lg bg-ink-50 p-2 text-xs hover:bg-teal-50 dark:bg-ink-800">
                      <span className="truncate font-medium">{intern.title}</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
