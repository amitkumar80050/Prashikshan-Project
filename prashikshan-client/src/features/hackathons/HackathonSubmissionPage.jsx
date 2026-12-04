import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, AlertCircle, Users, Clock, Send, Lock } from 'lucide-react';
import Button from '../../components/Button';
import SubmissionForm from './components/SubmissionForm';
import { useGetHackathonByIdQuery, useGetMyTeamQuery } from './hackathonsApi';

export default function HackathonSubmissionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: hackathonData, isLoading: isHackathonLoading } = useGetHackathonByIdQuery(id);
  const { data: myTeamData, isLoading: isTeamLoading, refetch: refetchMyTeam } = useGetMyTeamQuery(id);

  const hackathon = hackathonData?.data;
  const myTeam = myTeamData?.data;

  if (isHackathonLoading || isTeamLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-8">
        <div className="h-32 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="h-96 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <AlertCircle size={44} className="mx-auto text-amber-500" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
          Hackathon Not Found
        </h2>
        <Link to="/hackathons" className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Hackathons
          </Button>
        </Link>
      </div>
    );
  }

  if (!myTeam) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <Users size={44} className="mx-auto text-accent-500" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
          Team Registration Required
        </h2>
        <p className="mt-1 text-xs text-ink-500">
          You must form or join a team before submitting a hackathon solution.
        </p>
        <Link to={`/hackathons/${id}`} className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Go to Hackathon & Register Team
          </Button>
        </Link>
      </div>
    );
  }

  const now = new Date();
  const submissionDeadline = new Date(hackathon.submissionDeadline);
  const isLocked = now > submissionDeadline;

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to={`/hackathons/${id}/teams/${myTeam._id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Team Workspace
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-accent-100 px-3 py-1 text-[11px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                Team: {myTeam.name}
              </span>
              <span className="rounded-full bg-ink-100 px-3 py-1 text-[11px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                Track: {myTeam.track}
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              Project Submission
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              Submit your project repository, demo, video overview, and tech stack for evaluation.
            </p>
          </div>

          <div className="rounded-2xl border border-ink-200 bg-ink-50 p-4 dark:border-ink-700 dark:bg-ink-800/60 text-right">
            <span className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-ink-400">
              <Clock size={12} /> Deadline
            </span>
            <p className="mt-1 text-xs font-bold text-ink-900 dark:text-white">
              {submissionDeadline.toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Submission Form Component */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <SubmissionForm
          hackathonId={hackathon._id}
          submissionDeadline={hackathon.submissionDeadline}
          existingSubmission={myTeam.submission}
          onSuccess={() => {
            refetchMyTeam();
            setTimeout(() => {
              navigate(`/hackathons/${id}/teams/${myTeam._id}`);
            }, 1200);
          }}
        />
      </div>
    </div>
  );
}
