import { useState, useEffect } from 'react';
import { Star, CheckCircle2, Loader2, Award, FileText } from 'lucide-react';
import Button from '../../../components/Button';
import { useSubmitJudgeEvaluationMutation } from '../hackathonsApi';

export default function JudgeScoreForm({
  hackathonId,
  submission,
  criteria = [],
  existingEvaluation,
  onSuccess,
}) {
  const [submitEvaluation, { isLoading }] = useSubmitJudgeEvaluationMutation();

  const [scores, setScores] = useState([]);
  const [feedback, setFeedback] = useState('');
  const [strengths, setStrengths] = useState('');
  const [areasOfImprovement, setAreasOfImprovement] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Initialize scores based on criteria
  useEffect(() => {
    if (existingEvaluation && existingEvaluation.scores) {
      setScores(existingEvaluation.scores);
      setFeedback(existingEvaluation.feedback || '');
      setStrengths(existingEvaluation.strengths || '');
      setAreasOfImprovement(existingEvaluation.areasOfImprovement || '');
    } else if (criteria.length > 0) {
      setScores(
        criteria.map((c) => ({
          criterionName: c.name,
          score: 8,
          maxScore: c.maxScore || 10,
          weight: c.weight || 25,
        }))
      );
    }
  }, [criteria, existingEvaluation]);

  const handleScoreChange = (idx, newScore) => {
    const updated = [...scores];
    updated[idx].score = Number(newScore);
    setScores(updated);
  };

  // Calculate weighted total score
  const totalScore = scores
    .reduce((acc, curr) => acc + curr.score * ((curr.weight || 25) / 100), 0)
    .toFixed(1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await submitEvaluation({
        hackathonId,
        submissionId: submission._id,
        scores,
        feedback,
        strengths,
        areasOfImprovement,
      }).unwrap();

      setSuccessMsg('Evaluation submitted and scores recorded!');
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to submit evaluation.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Criteria Sliders */}
      <div className="space-y-4">
        <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-400">
          Scoring Rubric
        </h4>

        {scores.map((sc, idx) => (
          <div
            key={sc.criterionName}
            className="rounded-2xl border border-ink-100 bg-ink-50/30 p-4 dark:border-ink-800 dark:bg-ink-800/20"
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-ink-900 dark:text-white">
                {sc.criterionName} ({sc.weight}% weight)
              </span>
              <span className="rounded-md bg-accent-100 px-2 py-0.5 font-bold text-accent-700 dark:bg-accent-900/40 dark:text-accent-300">
                {sc.score} / {sc.maxScore}
              </span>
            </div>

            <input
              type="range"
              min="0"
              max={sc.maxScore}
              step="0.5"
              value={sc.score}
              onChange={(e) => handleScoreChange(idx, e.target.value)}
              className="w-full accent-accent-600 cursor-pointer"
            />
          </div>
        ))}

        {/* Calculated Total Card */}
        <div className="flex items-center justify-between rounded-2xl border border-accent-200 bg-accent-50/50 p-4 dark:border-accent-900/40 dark:bg-accent-950/20">
          <div className="flex items-center gap-2">
            <Award size={18} className="text-accent-600" />
            <span className="text-xs font-bold text-ink-900 dark:text-white">
              Weighted Final Score
            </span>
          </div>
          <span className="font-display text-xl font-black text-accent-700 dark:text-accent-300">
            {totalScore} / 10
          </span>
        </div>
      </div>

      {/* Qualitative Feedback */}
      <div className="space-y-3 border-t border-ink-100 pt-5 dark:border-ink-800">
        <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-400">
          Judge Feedback & Remarks
        </h4>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Key Strengths
          </label>
          <textarea
            rows={2}
            placeholder="Highlights of the project, clean architecture, innovative features..."
            value={strengths}
            onChange={(e) => setStrengths(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Areas of Improvement
          </label>
          <textarea
            rows={2}
            placeholder="Edge cases missed, suggestions for production scaling..."
            value={areasOfImprovement}
            onChange={(e) => setAreasOfImprovement(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            General Feedback
          </label>
          <textarea
            rows={2}
            placeholder="Constructive feedback for the team..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>
      </div>

      {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
      {successMsg && (
        <p className="text-xs text-emerald-600 flex items-center gap-1">
          <CheckCircle2 size={13} /> {successMsg}
        </p>
      )}

      <div className="flex justify-end border-t border-ink-100 pt-4 dark:border-ink-800">
        <Button type="submit" variant="accent" size="sm" disabled={isLoading} className="font-semibold">
          {isLoading && <Loader2 size={14} className="animate-spin mr-1" />}
          {existingEvaluation ? 'Update Evaluation' : 'Finalize & Submit Score'}
        </Button>
      </div>
    </form>
  );
}
