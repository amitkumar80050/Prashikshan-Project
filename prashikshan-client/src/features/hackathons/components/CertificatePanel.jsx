import { useState } from 'react';
import { Award, CheckCircle2, Loader2, Sparkles, FileCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../../components/Button';
import { useIssueHackathonCertificatesMutation } from '../hackathonsApi';

export default function CertificatePanel({
  hackathonId,
  isOrganizer = false,
  isParticipant = false,
  submission = null,
}) {
  const [issueCertificates, { isLoading }] = useIssueHackathonCertificatesMutation();
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const handleIssue = async () => {
    if (
      !window.confirm(
        'Generate official verifiable digital credentials for all participants and winners?'
      )
    )
      return;
    setFeedbackMsg(null);

    try {
      const res = await issueCertificates(hackathonId).unwrap();
      setFeedbackMsg({
        type: 'success',
        text: res.message || 'Certificates successfully generated and dispatched!',
      });
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to issue hackathon credentials.',
      });
    }
  };

  return (
    <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50/70 via-paper to-amber-100/30 p-6 shadow-card dark:border-amber-900/40 dark:from-amber-950/20 dark:to-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-400 text-amber-950 shadow-md">
            <Award size={24} />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
              <Sparkles size={11} /> Verifiable Credentials
            </div>
            <h3 className="mt-1 font-display text-base font-bold text-ink-900 dark:text-white">
              Official Hackathon Certificates
            </h3>
            <p className="mt-0.5 text-xs text-ink-600 dark:text-ink-300 max-w-lg">
              All submitted teams and ranked winners receive tamper-proof digital certificates verifiable by corporate recruiters and shareable on LinkedIn.
            </p>
          </div>
        </div>

        {/* Action button */}
        {isOrganizer ? (
          <Button
            variant="accent"
            size="sm"
            disabled={isLoading}
            onClick={handleIssue}
            className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm"
          >
            {isLoading && <Loader2 size={14} className="animate-spin" />}
            <Award size={15} /> Issue All Certificates
          </Button>
        ) : isParticipant ? (
          <Link to="/certificates">
            <Button
              variant="accent"
              size="sm"
              className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-sm"
            >
              <FileCheck size={15} /> View My Certificate Wallet <ArrowRight size={14} />
            </Button>
          </Link>
        ) : null}
      </div>

      {feedbackMsg && (
        <div
          className={`mt-4 rounded-xl p-3 text-xs font-medium ${
            feedbackMsg.type === 'error'
              ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              : 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
          }`}
        >
          {feedbackMsg.text}
        </div>
      )}
    </div>
  );
}
