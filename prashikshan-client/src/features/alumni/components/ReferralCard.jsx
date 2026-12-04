import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Clock,
  Briefcase,
  ExternalLink,
  Send,
  Users,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import Button from '../../../components/Button';
import Modal from '../../../components/Modal';
import { useApplyForReferralMutation } from '../alumniApi';

export default function ReferralCard({ referral, currentUser, onApplySuccess }) {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applyForReferral, { isLoading }] = useApplyForReferralMutation();

  const [form, setForm] = useState({
    fullName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    resumeUrl: '',
    portfolioUrl: '',
    coverNote: '',
  });

  const [feedback, setFeedback] = useState(null);

  if (!referral) return null;
  const alumni = referral.alumni || {};
  const isAlumniAuthor = currentUser && referral.alumni?._id === currentUser._id;
  const isFull = referral.referralsCount >= referral.referralLimit;

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await applyForReferral({
        id: referral._id,
        ...form,
      }).unwrap();

      setFeedback({
        type: 'success',
        text: 'Referral application submitted to alumni!',
      });

      setTimeout(() => {
        setApplyModalOpen(false);
        setFeedback(null);
        if (onApplySuccess) onApplySuccess();
      }, 1300);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.data?.message || 'Failed to submit referral application.',
      });
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-ink-100 bg-paper p-6 shadow-card transition-all hover:border-accent-300 dark:border-ink-800 dark:hover:border-accent-700">
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[10px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
              {referral.employmentType?.replace('_', ' ').toUpperCase()}
            </span>
            <h3 className="mt-2 font-display text-lg font-bold text-ink-900 dark:text-white">
              {referral.jobTitle}
            </h3>
            <p className="text-xs font-semibold text-accent-600 dark:text-accent-400 flex items-center gap-1.5 mt-0.5">
              <Building2 size={13} /> {referral.companyName}
            </p>
          </div>

          {/* Slots indicator */}
          <div className="rounded-2xl border border-ink-100 bg-ink-50 px-3 py-1.5 text-center dark:border-ink-800 dark:bg-ink-900/60 shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
              Referral Slots
            </span>
            <p className="font-display text-xs font-black text-ink-900 dark:text-white">
              {referral.referralsCount} / {referral.referralLimit}
            </p>
          </div>
        </div>

        {/* Highlights */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {referral.location || 'Remote'}
          </span>
          <span className="flex items-center gap-1">
            <Briefcase size={12} /> {referral.experienceRequired || '0-2 Years'}
          </span>
        </div>

        {/* Description snippet */}
        <p className="mt-3 text-xs leading-relaxed text-ink-600 dark:text-ink-300 line-clamp-3">
          {referral.description}
        </p>

        {/* Skills required */}
        {referral.skillsRequired?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {referral.skillsRequired.map((skill, idx) => (
              <span
                key={idx}
                className="rounded-lg bg-ink-100 px-2.5 py-0.5 text-[10px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Alumni referrer info & Apply button */}
      <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-accent-100 text-xs font-bold text-accent-700 dark:bg-accent-950 dark:text-accent-300">
            {alumni.firstName?.[0] || 'A'}
          </div>
          <div>
            <p className="text-xs font-bold text-ink-900 dark:text-white">
              Referred by {alumni.firstName} {alumni.lastName}
            </p>
            <p className="text-[10px] text-ink-400">
              Verified Alumnus @ {referral.companyName}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {referral.jobUrl && (
            <a
              href={referral.jobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-ink-200 px-2.5 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800 transition"
            >
              <ExternalLink size={12} /> Job Link
            </a>
          )}

          {!isAlumniAuthor && (
            <Button
              variant="accent"
              size="sm"
              disabled={isFull}
              onClick={() => setApplyModalOpen(true)}
              className="text-xs flex items-center gap-1"
            >
              <Send size={12} />
              {isFull ? 'Limit Reached' : 'Request Referral'}
            </Button>
          )}
        </div>
      </div>

      {/* Modal: Request Referral */}
      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Request Referral: ${referral.jobTitle} at ${referral.companyName}`}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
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
              Your Full Name *
            </label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Phone
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Resume Link (PDF URL or Google Drive Public Link) *
            </label>
            <input
              type="url"
              required
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              placeholder="https://drive.google.com/file/..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Portfolio / GitHub / LinkedIn URL
            </label>
            <input
              type="url"
              value={form.portfolioUrl}
              onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
              placeholder="https://github.com/..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Why are you a good fit? (Note to Alum) *
            </label>
            <textarea
              required
              rows={3}
              value={form.coverNote}
              onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
              placeholder="Highlight relevant projects, hackathons, or internships matching the required skills..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setApplyModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" size="sm" type="submit" disabled={isLoading}>
              {isLoading ? 'Submitting...' : 'Submit Referral Request'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
