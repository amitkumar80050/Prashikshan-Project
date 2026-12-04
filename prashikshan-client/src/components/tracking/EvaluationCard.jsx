import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Star } from 'lucide-react';

export default function EvaluationCard({ mentorEvaluation, companyFeedback, certificateId, status }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Faculty Mentor Evaluation</h3>
            {mentorEvaluation?.rating && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                <Star size={12} className="fill-amber-500 text-amber-500" /> {mentorEvaluation.rating} / 5
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-600 dark:text-ink-300">
            {mentorEvaluation?.comments || 'Pending faculty mentor rubric review.'}
          </p>
        </div>

        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Company Supervisor Feedback</h3>
            {companyFeedback?.rating && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-700">
                <Star size={12} className="fill-teal-500 text-teal-500" /> {companyFeedback.rating} / 5
              </span>
            )}
          </div>
          <p className="mt-2 text-xs text-ink-600 dark:text-ink-300">
            {companyFeedback?.comments || 'Pending industry supervisor final feedback.'}
          </p>
        </div>
      </div>

      {(status === 'completed' || certificateId) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={22} className="text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                Internship Completed &amp; Verified
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                Your verifiable Internship Completion Certificate is ready in your Certificate Wallet.
              </p>
            </div>
          </div>
          <Link
            to="/certificates"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Award size={14} /> View Certificate
          </Link>
        </div>
      )}
    </div>
  );
}
