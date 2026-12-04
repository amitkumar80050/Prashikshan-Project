import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useStructureJobRequirementsMutation } from '../../features/company/companyApi';

export default function PostingForm({ type = 'job', onSubmit, submitting = false, isVerified = false }) {
  const [structureAi, { isLoading: structuring }] = useStructureJobRequirementsMutation();
  const [form, setForm] = useState({
    title: '',
    description: '',
    location: 'Remote / Bengaluru',
    type: type === 'job' ? 'full_time' : 'internship',
    skills: '',
    salaryMin: '',
    salaryMax: '',
    status: isVerified ? 'open' : 'draft',
  });

  const handleAiStructure = async () => {
    try {
      const res = await structureAi({
        title: form.title,
        description: form.description,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      }).unwrap();
      if (res?.requiredSkills?.length) {
        setForm((prev) => ({
          ...prev,
          skills: res.requiredSkills.join(', '),
          description: prev.description
            ? prev.description
            : (res.responsibilities || []).map((r) => `• ${r}`).join('\n'),
        }));
      }
    } catch {
      // ignore fallback
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: form.title,
      description: form.description,
      location: form.location,
      employmentType: form.type,
      requiredSkills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      skillsRequired: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
      status: form.status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-bold text-ink-900 dark:text-white capitalize">
          Create {type} Posting
        </h3>
        <button
          type="button"
          disabled={structuring}
          onClick={handleAiStructure}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 hover:bg-primary-100 dark:bg-primary-950/50 dark:text-primary-300"
        >
          <Sparkles size={13} /> {structuring ? 'Structuring...' : 'AI Structure Requirements'}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Role / Title *</span>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={type === 'project' ? 'e.g. AI Resume Screener Capstone' : 'e.g. Full-Stack Engineer'}
            className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Location / Mode</span>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Required Skills (comma-separated)</span>
        <input
          value={form.skills}
          onChange={(e) => setForm({ ...form, skills: e.target.value })}
          placeholder="React, Node.js, MongoDB, DSA"
          className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </label>

      <label className="block">
        <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Description & Responsibilities *</span>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        />
      </label>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="rounded-xl border border-ink-200 px-3 py-2 text-xs font-semibold dark:border-ink-700 dark:bg-ink-800 dark:text-white"
        >
          <option value="draft">Save as Draft</option>
          <option value="open">Publish Live</option>
        </select>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : `Save ${type}`}
        </button>
      </div>
    </form>
  );
}
