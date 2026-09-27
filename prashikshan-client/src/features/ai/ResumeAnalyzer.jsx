import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';
import { useAnalyzeResumeMutation } from './aiApi';
import Button from '../../components/Button';

export default function ResumeAnalyzer() {
  const [targetRole, setTargetRole] = useState('');
  const [analyzeResume, { data, isLoading, error }] = useAnalyzeResumeMutation();

  const handleAnalyze = (e) => {
    e.preventDefault();
    analyzeResume({ targetRole });
  };

  const result = data?.data;

  return (
    <div>
      <h2 className="mb-1 font-display text-lg font-semibold text-ink-900">Resume Analyzer</h2>
      <p className="mb-4 text-sm text-ink-500">Get AI feedback on your uploaded resume, tailored to a target role.</p>

      <form onSubmit={handleAnalyze} className="mb-6 flex gap-2">
        <input
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="Target role (e.g. Frontend Developer Intern)"
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
        />
        <Button type="submit" variant="accent" disabled={isLoading}>
          {isLoading ? 'Analyzing…' : 'Analyze'}
        </Button>
      </form>

      {error && (
        <p className="text-sm text-red-600">{error.data?.message || 'Could not analyze your resume. Have you uploaded one yet?'}</p>
      )}

      {result && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-card bg-ink-900 px-4 py-2 text-center text-paper">
              <p className="font-display text-2xl font-semibold">{result.atsScore}</p>
              <p className="text-xs">ATS Score</p>
            </div>
          </div>

          {result.strengths?.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-teal-600">
                <CheckCircle2 size={16} /> Strengths
              </h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-ink-700">
                {result.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {result.weaknesses?.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-amber-600">
                <AlertTriangle size={16} /> Areas to improve
              </h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-ink-700">
                {result.weaknesses.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {result.suggestions?.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-1 text-sm font-semibold text-ink-900">
                <Lightbulb size={16} /> Suggestions
              </h3>
              <ul className="list-inside list-disc space-y-1 text-sm text-ink-700">
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}