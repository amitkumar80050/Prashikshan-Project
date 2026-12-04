import { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import { useSendConnectionRequestMutation } from '../alumniApi';

export default function ConnectionRequestModal({
  open,
  onClose,
  alumniUser,
  alumniProfile,
  onSuccess,
}) {
  const [sendConnectionRequest, { isLoading }] = useSendConnectionRequestMutation();

  const fullName = `${alumniUser?.firstName || 'Alum'} ${alumniUser?.lastName || ''}`.trim();
  const [message, setMessage] = useState(
    `Hi ${alumniUser?.firstName || 'there'}, I found your profile on the Prashikshan Alumni Network and would love to connect to learn more about your work at ${alumniProfile?.currentCompany || 'your company'}!`
  );

  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await sendConnectionRequest({
        recipientId: alumniUser._id,
        message,
      }).unwrap();

      setFeedback({
        type: 'success',
        text: `Connection request sent to ${fullName}!`,
      });

      setTimeout(() => {
        setFeedback(null);
        if (onSuccess) onSuccess();
      }, 1200);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.data?.message || 'Failed to send connection request.',
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={`Connect with ${fullName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-2xl border border-accent-100 bg-accent-50/50 p-3.5 dark:border-accent-900/40 dark:bg-accent-950/20 text-xs">
          <p className="font-semibold text-accent-900 dark:text-accent-200">
            {alumniProfile?.currentDesignation} at {alumniProfile?.currentCompany}
          </p>
          <p className="text-[11px] text-ink-500 mt-0.5">
            Class of {alumniProfile?.graduationYear} • {alumniProfile?.industry}
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-xl border p-3 text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Personal Note (Optional)
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Introduce yourself, mention shared interests or questions..."
            className="mt-1 w-full rounded-xl border border-ink-200 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
          <p className="mt-1 text-[11px] text-ink-400">
            Alumni are more likely to respond to a personalized, professional note.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="accent"
            size="sm"
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-1.5"
          >
            <Send size={13} />
            {isLoading ? 'Sending...' : 'Send Request'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
