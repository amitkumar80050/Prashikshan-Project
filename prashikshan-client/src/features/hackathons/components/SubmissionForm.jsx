import { useState, useEffect } from 'react';
import {
  Clock,
  AlertCircle,
  Github,
  ExternalLink,
  Video,
  FileText,
  Loader2,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import Button from '../../../components/Button';
import { useCreateOrUpdateSubmissionMutation } from '../hackathonsApi';

export default function SubmissionForm({
  hackathonId,
  submissionDeadline,
  existingSubmission,
  onSuccess,
}) {
  const [createOrUpdateSubmission, { isLoading }] = useCreateOrUpdateSubmissionMutation();

  const [form, setForm] = useState({
    projectTitle: '',
    tagline: '',
    description: '',
    techStackString: '',
    repositoryUrl: '',
    liveDemoUrl: '',
    videoDemoUrl: '',
    presentationUrl: '',
  });

  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [isLocked, setIsLocked] = useState(false);

  // Populate existing submission if editing
  useEffect(() => {
    if (existingSubmission) {
      setForm({
        projectTitle: existingSubmission.projectTitle || '',
        tagline: existingSubmission.tagline || '',
        description: existingSubmission.description || '',
        techStackString: (existingSubmission.techStack || []).join(', '),
        repositoryUrl: existingSubmission.repositoryUrl || '',
        liveDemoUrl: existingSubmission.liveDemoUrl || '',
        videoDemoUrl: existingSubmission.videoDemoUrl || '',
        presentationUrl: existingSubmission.presentationUrl || '',
      });
    }
  }, [existingSubmission]);

  // Live countdown to deadline
  useEffect(() => {
    if (!submissionDeadline) return;

    const target = new Date(submissionDeadline).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        setIsLocked(true);
        setTimeLeft('Submissions Locked');
        return;
      }

      setIsLocked(false);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${hours}h ${mins}m ${secs}s remaining`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [submissionDeadline]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (isLocked) {
      setErrorMsg('The submission window is closed. Changes can no longer be accepted.');
      return;
    }

    const payload = {
      hackathonId,
      projectTitle: form.projectTitle,
      tagline: form.tagline,
      description: form.description,
      repositoryUrl: form.repositoryUrl,
      liveDemoUrl: form.liveDemoUrl,
      videoDemoUrl: form.videoDemoUrl,
      presentationUrl: form.presentationUrl,
      techStack: form.techStackString
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      await createOrUpdateSubmission(payload).unwrap();
      setSuccessMsg('Project submission saved successfully!');
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to save submission.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Deadline Timer Banner */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
          isLocked
            ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300'
            : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300'
        }`}
      >
        <div className="flex items-center gap-2 text-xs font-semibold">
          {isLocked ? <Lock size={16} /> : <Clock size={16} />}
          <span>
            Submission Deadline:{' '}
            <strong>{new Date(submissionDeadline).toLocaleString()}</strong>
          </span>
        </div>

        <div className="rounded-lg bg-black/10 px-3 py-1 text-xs font-black tracking-wider">
          {timeLeft}
        </div>
      </div>

      {isLocked && (
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs text-red-800 dark:border-red-900/40 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle size={15} className="inline mr-1.5" />
          Submissions have closed. The judging panel is now evaluating candidate projects.
        </div>
      )}

      {/* Project Basic Info */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Project Name *
          </label>
          <input
            type="text"
            required
            disabled={isLocked}
            placeholder="e.g. HealthNode Offline Diagnostic Assistant"
            value={form.projectTitle}
            onChange={(e) => setForm((f) => ({ ...f, projectTitle: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            One-line Pitch / Tagline
          </label>
          <input
            type="text"
            disabled={isLocked}
            placeholder="Brief summary of your prototype (max 150 chars)"
            value={form.tagline}
            onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Detailed Description & Architecture *
          </label>
          <textarea
            required
            rows={5}
            disabled={isLocked}
            placeholder="Describe what you built, system architecture, challenges you overcame, and impact."
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            Tech Stack Used (comma separated)
          </label>
          <input
            type="text"
            disabled={isLocked}
            placeholder="React, Node.js, WebAssembly, Redis, Docker"
            value={form.techStackString}
            onChange={(e) => setForm((f) => ({ ...f, techStackString: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>
      </div>

      {/* Deliverable URLs */}
      <div className="space-y-4 border-t border-ink-100 pt-5 dark:border-ink-800">
        <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-400">
          Repository & Live Links
        </h4>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            <Github size={13} className="inline mr-1" /> Public GitHub / GitLab Repository URL *
          </label>
          <input
            type="url"
            required
            disabled={isLocked}
            placeholder="https://github.com/your-team/your-repo"
            value={form.repositoryUrl}
            onChange={(e) => setForm((f) => ({ ...f, repositoryUrl: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              <ExternalLink size={13} className="inline mr-1" /> Live Working Demo URL
            </label>
            <input
              type="url"
              disabled={isLocked}
              placeholder="https://your-project.vercel.app"
              value={form.liveDemoUrl}
              onChange={(e) => setForm((f) => ({ ...f, liveDemoUrl: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              <Video size={13} className="inline mr-1" /> Video Demo URL (YouTube / Loom)
            </label>
            <input
              type="url"
              disabled={isLocked}
              placeholder="https://youtube.com/watch?v=..."
              value={form.videoDemoUrl}
              onChange={(e) => setForm((f) => ({ ...f, videoDemoUrl: e.target.value }))}
              className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
            <FileText size={13} className="inline mr-1" /> Pitch Deck / Presentation Slides Link
          </label>
          <input
            type="url"
            disabled={isLocked}
            placeholder="Google Slides / Pitch Deck PDF link"
            value={form.presentationUrl}
            onChange={(e) => setForm((f) => ({ ...f, presentationUrl: e.target.value }))}
            className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 disabled:opacity-60 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
          <CheckCircle2 size={14} className="inline mr-1" /> {successMsg}
        </div>
      )}

      <div className="flex items-center justify-end border-t border-ink-100 pt-5 dark:border-ink-800">
        <Button
          type="submit"
          variant="accent"
          disabled={isLoading || isLocked}
          className="inline-flex items-center gap-1.5 font-semibold"
        >
          {isLoading && <Loader2 size={14} className="animate-spin" />}
          {isLocked ? 'Submissions Closed' : existingSubmission ? 'Update Submission' : 'Submit Project'}
        </Button>
      </div>
    </form>
  );
}
