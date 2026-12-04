import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  FileText,
  History,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  useAnalyzeResumeMutation,
  useGetResumeAnalysisHistoryQuery,
  useDeleteResumeAnalysisMutation,
} from './aiApi';
import { useListResumesQuery, useUpdateResumeMutation } from '../resume/resumeApi';
import Button from '../../components/Button';

export default function ResumeAnalyzer() {
  const { data: resumesRes } = useListResumesQuery();
  const resumes = resumesRes?.data || [];

  const [resumeId, setResumeId] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dismissedRewrites, setDismissedRewrites] = useState([]);
  const [appliedRewrites, setAppliedRewrites] = useState([]);

  const [analyzeResume, { data, isLoading, error }] = useAnalyzeResumeMutation();
  const { data: historyRes } = useGetResumeAnalysisHistoryQuery();
  const [deleteHistory] = useDeleteResumeAnalysisMutation();
  const [updateResume] = useUpdateResumeMutation();

  const activeResumeId = resumeId || resumes[0]?._id || '';
  const result = data?.data;
  const history = historyRes?.data || [];

  const handleAnalyze = (e) => {
    e.preventDefault();
    setDismissedRewrites([]);
    setAppliedRewrites([]);
    analyzeResume({
      resumeId: activeResumeId || undefined,
      targetRole: targetRole.trim() || undefined,
      jobDescription: jobDescription.trim() || undefined,
    });
  };

  const handleApplyRewrite = async (idx, rewrite) => {
    const target = resumes.find((r) => r._id === activeResumeId);
    if (!target) return;
    const nextSections = JSON.parse(JSON.stringify(target.sections || {}));
    if (Array.isArray(nextSections.projects) && nextSections.projects.length > 0) {
      nextSections.projects[0].description = rewrite.improved;
    } else if (nextSections.personalInfo) {
      nextSections.personalInfo.summary = rewrite.improved;
    }
    await updateResume({ id: target._id, sections: nextSections }).unwrap();
    setAppliedRewrites((prev) => [...prev, idx]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-white">
          AI Resume Analyzer &amp; JD Matcher
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          Evaluate your resume against ATS standards and an optional target Job Description (PII is automatically redacted).
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
              Select Resume
            </label>
            <select
              value={activeResumeId}
              onChange={(e) => setResumeId(e.target.value)}
              className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              {resumes.length === 0 && <option value="">Profile Resume</option>}
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
              Target Role
            </label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Frontend Developer Intern"
              className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
            Target Job Description (optional, max 10,000 chars)
          </label>
          <textarea
            rows={3}
            maxLength={10000}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste a Job Description to get side-by-side keyword alignment and match percentage..."
            className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <Button type="submit" variant="primary" size="sm" iconLeft={Sparkles} loading={isLoading}>
          {isLoading ? 'Analyzing Resume…' : 'Run ATS Analysis'}
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error.data?.message || 'Could not analyze your resume. Please retry.'}
        </p>
      )}

      {result && (
        <div className="space-y-6 border-t border-ink-100 pt-5 dark:border-ink-800">
          {/* ScoreCard & JobMatchSummary */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-ink-100 bg-ink-50/70 p-4 dark:border-ink-800 dark:bg-ink-950/40">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">ATS Readiness</p>
                  <p className="mt-1 font-display text-3xl font-bold text-ink-900 dark:text-white">
                    {result.atsScore} / 100
                  </p>
                </div>
                <FileText size={28} className="text-primary-600" />
              </div>

              {result.categoryBreakdown && (
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  {Object.entries(result.categoryBreakdown).map(([k, val]) => (
                    <div key={k} className="rounded-lg bg-white p-2 dark:bg-ink-900">
                      <div className="flex justify-between capitalize text-ink-600 dark:text-ink-300">
                        <span>{k}</span>
                        <span className="font-semibold">{val}%</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-ink-100 dark:bg-ink-800">
                        <div className="h-full rounded-full bg-primary-600" style={{ width: `${Math.min(100, val)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {result.jobMatch && (
              <div className="rounded-2xl border border-ink-100 bg-teal-50/60 p-4 dark:border-ink-800 dark:bg-teal-950/20">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  JD Alignment Match
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-teal-700 dark:text-teal-300">
                  {result.jobMatch.matchPct}%
                </p>
                {(result.jobMatch.matchedTerms || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {result.jobMatch.matchedTerms.map((term) => (
                      <span key={term} className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-teal-700 shadow-xs dark:bg-ink-900 dark:text-teal-300">
                        {term}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* SkillGapList & Keywords */}
          {(result.missingSkills?.length > 0 || result.recommendedKeywords?.length > 0) && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {result.missingSkills?.length > 0 && (
                <div className="rounded-xl border border-ink-100 p-4 dark:border-ink-800">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-600">
                    Missing / Priority Skills
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.missingSkills.map((item, i) => (
                      <span key={i} className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                        {item.skill || item} {item.priority ? `(${item.priority})` : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.recommendedKeywords?.length > 0 && (
                <div className="rounded-xl border border-ink-100 p-4 dark:border-ink-800">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-primary-600">
                    Recommended Action Keywords
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.recommendedKeywords.map((kw, i) => (
                      <span key={i} className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 dark:bg-primary-950/40 dark:text-primary-300">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Weak Sections */}
          {result.weakSections?.length > 0 && (
            <div className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-amber-600">
                <AlertTriangle size={15} /> Section Diagnostics
              </h3>
              {result.weakSections.map((ws, i) => (
                <div key={i} className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-3 text-xs dark:border-amber-900/50 dark:bg-amber-950/20">
                  <p className="font-semibold text-ink-900 dark:text-white">{ws.section}</p>
                  <p className="mt-0.5 text-ink-600 dark:text-ink-300">{ws.issue}</p>
                  <p className="mt-1 font-medium text-emerald-700 dark:text-emerald-300">Fix: {ws.fix}</p>
                </div>
              ))}
            </div>
          )}

          {/* SuggestionPanel: Before/After Rewrites */}
          {result.rewrites?.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink-900 dark:text-white">
                AI Content Rewrite Suggestions
              </h3>
              {result.rewrites.map((rw, idx) => {
                if (dismissedRewrites.includes(idx)) return null;
                const isApplied = appliedRewrites.includes(idx);
                return (
                  <div key={idx} className="rounded-xl border border-ink-200 bg-white p-4 text-xs dark:border-ink-700 dark:bg-ink-900 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-primary-600">{rw.section}</span>
                      <div className="flex items-center gap-2">
                        {activeResumeId && (
                          <button
                            type="button"
                            disabled={isApplied}
                            onClick={() => handleApplyRewrite(idx, rw)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            <Check size={12} /> {isApplied ? 'Applied' : 'Apply to Resume'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDismissedRewrites((p) => [...p, idx])}
                          className="rounded-lg p-1 text-ink-400 hover:bg-ink-100"
                          title="Dismiss"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="rounded bg-red-50/70 p-2 text-red-800 line-through dark:bg-red-950/30 dark:text-red-300">
                      {rw.original}
                    </p>
                    <p className="flex items-center gap-1 rounded bg-emerald-50/70 p-2 font-medium text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <ArrowRight size={13} className="shrink-0" /> {rw.improved}
                    </p>
                    {rw.rationale && <p className="text-ink-500">{rw.rationale}</p>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Strengths */}
          {result.strengths?.length > 0 && (
            <div>
              <h3 className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-emerald-600">
                <CheckCircle2 size={14} /> Key Strengths
              </h3>
              <ul className="list-inside list-disc space-y-1 text-xs text-ink-700 dark:text-ink-300">
                {result.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Analysis History */}
      {history.length > 0 && (
        <div className="border-t border-ink-100 pt-4 dark:border-ink-800">
          <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-500">
            <History size={14} /> Recent Analyses
          </h3>
          <div className="space-y-2">
            {history.slice(0, 5).map((item) => (
              <div key={item._id} className="flex items-center justify-between rounded-xl border border-ink-100 px-3 py-2 text-xs dark:border-ink-800">
                <div>
                  <span className="font-semibold text-ink-900 dark:text-white">{item.targetRole}</span>
                  <span className="ml-2 text-ink-400">· ATS {item.atsScore}/100</span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteHistory(item._id)}
                  className="text-ink-400 hover:text-red-600"
                  title="Discard"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
