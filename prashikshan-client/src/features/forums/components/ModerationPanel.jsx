import React, { useState } from 'react';
import { Flag, ShieldAlert, Pin, Lock, EyeOff, AlertTriangle, Check, X } from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import {
  useCreateForumReportMutation,
  usePinForumQuestionMutation,
  useCloseForumQuestionMutation,
} from '../forumApi';

const REPORT_REASONS = [
  { value: 'spam', label: 'Spam or Advertising', desc: 'Promotional content, commercial solicitation, or repetitive text' },
  { value: 'harassment', label: 'Harassment or Hate Speech', desc: 'Disrespectful language, targeting individuals, or discrimination' },
  { value: 'inappropriate', label: 'Inappropriate Content', desc: 'NSFW, offensive material, or vulgar language' },
  { value: 'misinformation', label: 'Misinformation', desc: 'Technically misleading or demonstrably false answers' },
  { value: 'other', label: 'Other Issue', desc: 'Anything else violating community conduct' },
];

export default function ModerationPanel({
  targetType, // 'question' | 'answer' | 'comment'
  targetId,
  isReportOpen,
  onCloseReport,
  isModerator = false,
  questionState = null, // { isPinned, isClosed, id }
}) {
  const [reason, setReason] = useState('spam');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [createReport, { isLoading: isReporting }] = useCreateForumReportMutation();
  const [pinQuestion, { isLoading: isPinning }] = usePinForumQuestionMutation();
  const [closeQuestion, { isLoading: isClosing }] = useCloseForumQuestionMutation();

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await createReport({
        targetType,
        targetId,
        reason,
        description: description.trim(),
      }).unwrap();
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setDescription('');
        onCloseReport();
      }, 1500);
    } catch (err) {
      console.error('Report submission failed:', err);
    }
  };

  const handlePin = async () => {
    if (!questionState) return;
    try {
      await pinQuestion({ id: questionState.id }).unwrap();
    } catch (err) {
      console.error('Pin action failed:', err);
    }
  };

  const handleClose = async () => {
    if (!questionState) return;
    try {
      await closeQuestion({ id: questionState.id }).unwrap();
    } catch (err) {
      console.error('Close action failed:', err);
    }
  };

  return (
    <>
      {/* Report Modal */}
      <Modal open={isReportOpen} onClose={onCloseReport} title="Report to Moderators">
        {submitted ? (
          <div className="py-6 text-center space-y-2">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check size={24} />
            </div>
            <h3 className="font-semibold text-ink-900">Report Submitted</h3>
            <p className="text-xs text-ink-500">
              Our moderation team will review this content against community guidelines.
            </p>
          </div>
        ) : (
          <form onSubmit={handleReportSubmit} className="space-y-4">
            <p className="text-xs text-ink-600">
              Help keep Prashikshan safe and constructive. Select why you are reporting this {targetType}:
            </p>

            <div className="space-y-2">
              {REPORT_REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    reason === r.value
                      ? 'border-accent-500 bg-accent-50/50 dark:bg-accent-950/20'
                      : 'border-ink-200 hover:border-ink-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="report_reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-0.5 text-accent-600 focus:ring-accent-500"
                  />
                  <div>
                    <p className="text-xs font-semibold text-ink-900">{r.label}</p>
                    <p className="text-[11px] text-ink-500">{r.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-700 mb-1">
                Additional context (optional):
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                maxLength={500}
                placeholder="Specific details to help moderators investigate..."
                className="w-full rounded-xl border border-ink-200 bg-paper p-2.5 text-xs text-ink-900 outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onCloseReport}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm" disabled={isReporting}>
                {isReporting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Moderator Action Bar (when isModerator is true and questionState is provided) */}
      {isModerator && questionState && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs dark:border-amber-800 dark:bg-amber-950/30">
          <div className="flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-200 mr-2">
            <ShieldAlert size={15} />
            <span>Moderator Actions:</span>
          </div>

          <button
            type="button"
            onClick={handlePin}
            disabled={isPinning}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
              questionState.isPinned
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-paper text-ink-700 border border-ink-200 hover:bg-ink-100'
            }`}
          >
            <Pin size={12} /> {questionState.isPinned ? 'Unpin' : 'Pin'}
          </button>

          <button
            type="button"
            onClick={handleClose}
            disabled={isClosing}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
              questionState.isClosed
                ? 'bg-rose-600 text-white hover:bg-rose-700'
                : 'bg-paper text-ink-700 border border-ink-200 hover:bg-ink-100'
            }`}
          >
            <Lock size={12} /> {questionState.isClosed ? 'Reopen Discussion' : 'Close Question'}
          </button>
        </div>
      )}
    </>
  );
}
