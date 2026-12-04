import { useState } from 'react';
import { Award, CheckCircle2, CircleAlert, Star } from 'lucide-react';
import { useEvaluateProjectMutation } from './projectApi';

export default function EvaluationPanel({ project, isManager }) {
  const [evaluateProject, { isLoading, error }] = useEvaluateProjectMutation();
  const [score, setScore] = useState(project.evaluation?.score ?? 85);
  const [feedback, setFeedback] = useState(project.evaluation?.feedback || '');
  const [strengths, setStrengths] = useState((project.evaluation?.strengths || []).join(', '));
  const [improvements, setImprovements] = useState((project.evaluation?.improvements || []).join(', '));

  const submitEvaluation = async (event) => {
    event.preventDefault();
    try {
      await evaluateProject({
        projectId: project._id,
        score: Number(score),
        feedback,
        strengths: strengths.split(',').map((item) => item.trim()).filter(Boolean),
        improvements: improvements.split(',').map((item) => item.trim()).filter(Boolean),
      }).unwrap();
    } catch {
      // The mutation error is displayed above the form.
    }
  };

  if (project.evaluation) {
    return (
      <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600"><Award size={22} /></span>
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">Final review</p><h2 className="mt-1 font-display text-lg font-semibold text-ink-900">Project evaluation</h2></div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-amber-800">
            <Star size={17} fill="currentColor" />
            <span className="text-xl font-bold">{project.evaluation.score}</span>
            <span className="text-sm">/ 100</span>
          </div>
        </div>
        {project.evaluation.feedback && <p className="mt-6 whitespace-pre-line text-sm leading-7 text-ink-600">{project.evaluation.feedback}</p>}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {project.evaluation.strengths?.length > 0 && (
            <div className="rounded-xl bg-teal-50/70 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-teal-800"><CheckCircle2 size={16} /> Strengths</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-teal-900">{project.evaluation.strengths.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          )}
          {project.evaluation.improvements?.length > 0 && (
            <div className="rounded-xl bg-amber-50/70 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-800"><CircleAlert size={16} /> Growth areas</h3>
              <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-900">{project.evaluation.improvements.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          )}
        </div>
        {project.evaluation.evaluatedAt && <p className="mt-5 text-xs text-ink-400">Evaluated {new Date(project.evaluation.evaluatedAt).toLocaleDateString()}</p>}
      </section>
    );
  }

  if (!isManager || project.status !== 'review') {
    return (
      <div className="rounded-2xl border border-dashed border-ink-100 bg-paper p-10 text-center">
        <Award size={24} className="mx-auto text-ink-300" />
        <h2 className="mt-3 font-display text-lg font-semibold text-ink-900">Evaluation is not ready yet</h2>
        <p className="mt-1 text-sm text-ink-500">{project.status === 'review' ? 'A project reviewer will add a final score and feedback here.' : 'The project evaluation will appear here after the team submits its work for review.'}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submitEvaluation} className="space-y-5 rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">Reviewer workspace</p>
        <h2 className="mt-1 font-display text-xl font-semibold text-ink-900">Evaluate the project</h2>
        <p className="mt-1 text-sm text-ink-500">Your review will be shared with the project team and complete the project.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">{error.data?.message || 'Unable to save this evaluation.'}</p>}
      <label className="block max-w-xs text-sm font-medium text-ink-700">
        Score <span className="text-ink-400">(0–100)</span>
        <input type="number" min="0" max="100" required value={score} onChange={(event) => setScore(event.target.value)} className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 outline-none focus:border-violet-400" />
      </label>
      <label className="block text-sm font-medium text-ink-700">
        Feedback for the team
        <textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} maxLength={5000} rows={7} placeholder="Share specific feedback on the solution, collaboration, and delivery…" className="mt-1.5 w-full resize-y rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
      </label>
      <label className="block text-sm font-medium text-ink-700">
        Strengths <span className="font-normal text-ink-400">(comma separated)</span>
        <input value={strengths} onChange={(event) => setStrengths(event.target.value)} placeholder="Team collaboration, clear documentation" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
      </label>
      <label className="block text-sm font-medium text-ink-700">
        Growth areas <span className="font-normal text-ink-400">(comma separated)</span>
        <input value={improvements} onChange={(event) => setImprovements(event.target.value)} placeholder="Testing, deployment readiness" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
      </label>
      <button type="submit" disabled={isLoading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60">
        <Award size={16} /> {isLoading ? 'Saving evaluation…' : 'Submit final evaluation'}
      </button>
    </form>
  );
}
