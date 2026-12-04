import { useState } from 'react';
import { PlusCircle, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import Modal from '../../../components/Modal';
import Button from '../../../components/Button';
import { useCreateReferralPostingMutation } from '../alumniApi';

export default function ReferralFormModal({ open, onClose, defaultCompany, onSuccess }) {
  const [createReferral, { isLoading }] = useCreateReferralPostingMutation();

  const [form, setForm] = useState({
    jobTitle: '',
    companyName: defaultCompany || '',
    jobId: '',
    jobUrl: '',
    location: 'Bengaluru / Remote',
    employmentType: 'full_time',
    experienceRequired: '0-2 Years / Freshers',
    description: '',
    skillsRequired: '',
    referralLimit: 15,
  });

  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await createReferral({
        ...form,
        skillsRequired: form.skillsRequired
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        referralLimit: Number(form.referralLimit) || 15,
      }).unwrap();

      setFeedback({
        type: 'success',
        text: 'Referral opening posted successfully!',
      });

      setTimeout(() => {
        setFeedback(null);
        if (onSuccess) onSuccess();
      }, 1200);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.data?.message || 'Failed to post referral.',
      });
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Post a Job Referral Opportunity">
      <form onSubmit={handleSubmit} className="space-y-4">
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={form.jobTitle}
              onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              placeholder="e.g. Software Engineer - Backend"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              placeholder="e.g. Google, Microsoft, Stripe"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Employment Type
            </label>
            <select
              value={form.employmentType}
              onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              <option value="full_time">Full Time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
              <option value="part_time">Part Time</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Experience Level
            </label>
            <input
              type="text"
              value={form.experienceRequired}
              onChange={(e) => setForm({ ...form, experienceRequired: e.target.value })}
              placeholder="0-2 Years / Freshers"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Referral Cap
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={form.referralLimit}
              onChange={(e) => setForm({ ...form, referralLimit: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Job URL / Career Portal Link
            </label>
            <input
              type="url"
              value={form.jobUrl}
              onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              placeholder="https://company.com/careers/..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Location / Workplace
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Remote / Hybrid / Bengaluru"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Required Skills (comma separated)
          </label>
          <input
            type="text"
            value={form.skillsRequired}
            onChange={(e) => setForm({ ...form, skillsRequired: e.target.value })}
            placeholder="Go, React, Algorithms, Distributed Systems"
            className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Description & Referral Expectations *
          </label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe team focus, role details, what you look for in prospective candidates..."
            className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="accent" size="sm" type="submit" disabled={isLoading}>
            {isLoading ? 'Posting...' : 'Post Referral'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
