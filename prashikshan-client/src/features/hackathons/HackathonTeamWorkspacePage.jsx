import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Users,
  Copy,
  Check,
  Crown,
  Share2,
  Calendar,
  Clock,
  Sparkles,
  ChevronLeft,
  FileText,
  Github,
  ExternalLink,
  Video,
  AlertCircle,
  CheckCircle2,
  Lock,
  Send,
  Edit3,
} from 'lucide-react';
import Button from '../../components/Button';
import {
  useGetTeamByIdQuery,
  useGetHackathonByIdQuery,
} from './hackathonsApi';

export default function HackathonTeamWorkspacePage() {
  const { id: hackathonId, teamId } = useParams();
  const { user } = useSelector((state) => state.auth);

  const { data: teamData, isLoading: isTeamLoading } = useGetTeamByIdQuery({
    hackathonId,
    teamId,
  });
  const { data: hackathonData, isLoading: isHackathonLoading } = useGetHackathonByIdQuery(
    hackathonId
  );

  const [copiedCode, setCopiedCode] = useState(false);

  const team = teamData?.data;
  const hackathon = hackathonData?.data;

  if (isTeamLoading || isHackathonLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 py-8">
        <div className="h-44 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-72 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          <div className="h-72 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
        </div>
      </div>
    );
  }

  if (!team || !hackathon) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <AlertCircle size={44} className="mx-auto text-amber-500" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
          Team Workspace Not Found
        </h2>
        <p className="mt-1 text-xs text-ink-500">
          The team does not exist or you do not have permission to view this workspace.
        </p>
        <Link to={`/hackathons/${hackathonId}`} className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Hackathon
          </Button>
        </Link>
      </div>
    );
  }

  const isLeader = user && team.leader && (team.leader._id || team.leader) === user._id;
  const now = new Date();
  const submissionDeadline = new Date(hackathon.submissionDeadline);
  const isLocked = now > submissionDeadline;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(team.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareInvite = () => {
    const inviteText = `Join my team "${team.name}" for ${hackathon.title} on Prashikshan! Use invite code: ${team.inviteCode}`;
    if (navigator.share) {
      navigator.share({
        title: `Join team ${team.name}`,
        text: inviteText,
        url: window.location.origin + `/hackathons/${hackathonId}`,
      });
    } else {
      navigator.clipboard.writeText(inviteText);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/hackathons/${hackathonId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to {hackathon.title}
        </Link>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShareInvite}
            className="flex items-center gap-1.5 text-xs"
          >
            <Share2 size={14} />
            Share Invite
          </Button>
        </div>
      </div>

      {/* Hero Workspace Banner */}
      <div className="rounded-3xl border border-ink-100 bg-gradient-to-br from-paper via-ink-50/30 to-accent-50/20 p-6 shadow-card dark:border-ink-800 dark:from-ink-900 dark:via-ink-900 dark:to-accent-950/20 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-accent-100 px-3 py-1 text-[11px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                Track: {team.track || 'General'}
              </span>
              {team.hasSubmitted ? (
                <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 size={12} /> Project Submitted
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <Clock size={12} /> Pending Submission
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              {team.name}
            </h1>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">
              {team.projectIdea || 'No description provided for this team project.'}
            </p>
          </div>

          {/* Quick Invite Box */}
          <div className="rounded-2xl border border-accent-200 bg-accent-50/60 p-4 dark:border-accent-900/60 dark:bg-accent-950/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent-700 dark:text-accent-400">
              Team Invite Code
            </span>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="font-mono text-base font-black tracking-widest text-ink-900 dark:text-white">
                {team.inviteCode}
              </span>
              <button
                onClick={handleCopyCode}
                className="grid h-8 w-8 place-items-center rounded-lg bg-accent-600 text-white shadow-sm hover:bg-accent-700 transition"
                title="Copy code"
              >
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
            <p className="mt-1 text-[10px] text-ink-500">
              Share this code with teammates to join.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Problem & Submission */}
        <div className="lg:col-span-2 space-y-6">
          {/* Selected Problem Statement */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Selected Challenge
              </h3>
              <Link
                to={`/hackathons/${hackathonId}`}
                className="text-xs font-semibold text-accent-600 hover:underline dark:text-accent-400"
              >
                Browse all challenges
              </Link>
            </div>

            {team.problemStatement ? (
              <div className="mt-4 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[11px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                    {team.problemStatement.track}
                  </span>
                  <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-[11px] font-bold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                    {team.problemStatement.difficulty}
                  </span>
                </div>

                <h4 className="font-display text-base font-bold text-ink-900 dark:text-white">
                  {team.problemStatement.title}
                </h4>
                <p className="text-xs text-ink-600 dark:text-ink-400 leading-relaxed">
                  {team.problemStatement.description}
                </p>

                {team.problemStatement.deliverables?.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[11px] font-bold text-ink-400 uppercase tracking-wider">
                      Expected Deliverables:
                    </span>
                    <ul className="mt-1 list-disc pl-5 text-xs text-ink-600 dark:text-ink-300 space-y-1">
                      {team.problemStatement.deliverables.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-ink-200 p-6 text-center dark:border-ink-800">
                <FileText size={32} className="mx-auto text-ink-300" />
                <p className="mt-2 text-xs font-semibold text-ink-700 dark:text-ink-300">
                  No problem statement chosen yet
                </p>
                <p className="text-[11px] text-ink-500">
                  Select a challenge from the hackathon problem statement list.
                </p>
                <Link to={`/hackathons/${hackathonId}`} className="mt-3 inline-block">
                  <Button variant="secondary" size="sm" className="text-xs">
                    Choose Problem Statement
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Submission Details */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Hackathon Submission
              </h3>
              {!isLocked && (
                <Link to={`/hackathons/${hackathonId}/submit`}>
                  <Button variant="accent" size="sm" className="text-xs flex items-center gap-1.5">
                    {team.hasSubmitted ? <Edit3 size={13} /> : <Send size={13} />}
                    {team.hasSubmitted ? 'Edit Submission' : 'Submit Project'}
                  </Button>
                </Link>
              )}
            </div>

            {team.submission ? (
              <div className="mt-4 space-y-4">
                <div>
                  <h4 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                    {team.submission.projectTitle}
                  </h4>
                  {team.submission.tagline && (
                    <p className="text-xs font-medium text-accent-600 dark:text-accent-400">
                      {team.submission.tagline}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 leading-relaxed whitespace-pre-line">
                    {team.submission.description}
                  </p>
                </div>

                {/* Tech stack tags */}
                {team.submission.techStack?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {team.submission.techStack.map((tech, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-ink-100 px-2.5 py-1 text-[11px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}

                {/* Links */}
                <div className="flex flex-wrap gap-3 pt-2">
                  {team.submission.repositoryUrl && (
                    <a
                      href={team.submission.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800 transition"
                    >
                      <Github size={14} /> Repository
                    </a>
                  )}

                  {team.submission.liveDemoUrl && (
                    <a
                      href={team.submission.liveDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-accent-700 transition"
                    >
                      <ExternalLink size={14} /> Live Demo
                    </a>
                  )}

                  {team.submission.videoDemoUrl && (
                    <a
                      href={team.submission.videoDemoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800 transition"
                    >
                      <Video size={14} /> Video Demo
                    </a>
                  )}

                  {team.submission.presentationUrl && (
                    <a
                      href={team.submission.presentationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800 transition"
                    >
                      <FileText size={14} /> Slide Deck
                    </a>
                  )}
                </div>

                <div className="pt-2 text-[11px] text-ink-400">
                  Last updated:{' '}
                  {new Date(
                    team.submission.updatedAt || team.submission.createdAt
                  ).toLocaleString()}
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-ink-200 p-6 text-center dark:border-ink-800">
                <Send size={32} className="mx-auto text-ink-300" />
                <p className="mt-2 text-xs font-semibold text-ink-700 dark:text-ink-300">
                  No project submitted yet
                </p>
                <p className="text-[11px] text-ink-500">
                  {isLocked
                    ? 'Submissions for this hackathon are closed.'
                    : 'Submit your code repository, demo link, and presentation before deadline.'}
                </p>
                {!isLocked && (
                  <Link to={`/hackathons/${hackathonId}/submit`} className="mt-3 inline-block">
                    <Button variant="accent" size="sm" className="text-xs">
                      Submit Solution
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Team Roster & Deadlines */}
        <div className="space-y-6">
          {/* Team Roster */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Team Roster ({team.members?.length || 0}/{hackathon.maxTeamSize})
              </h3>
            </div>

            <div className="mt-4 space-y-3">
              {team.members?.map((member, idx) => {
                const memberUser = member.user || {};
                const isUserLeader = (team.leader?._id || team.leader) === memberUser._id;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-2xl border border-ink-100 bg-ink-50/50 p-3.5 dark:border-ink-800 dark:bg-ink-900/40"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent-100 text-xs font-bold text-accent-700 dark:bg-accent-950 dark:text-accent-300">
                        {memberUser.name?.[0] || 'U'}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-ink-900 dark:text-white">
                            {memberUser.name || 'Teammate'}
                          </p>
                          {isUserLeader && (
                            <span className="flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                              <Crown size={10} /> Leader
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-ink-500">
                          {member.role || 'Full Stack Hacker'}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submission Deadline countdown card */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
            <div className="flex items-center gap-2 text-ink-400 text-xs font-bold uppercase tracking-wider">
              <Clock size={14} /> Submission Deadline
            </div>
            <p className="mt-2 text-xs font-semibold text-ink-900 dark:text-white">
              {new Date(hackathon.submissionDeadline).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
            {isLocked ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-800 dark:bg-red-950/40 dark:text-red-300">
                <Lock size={14} /> Submissions Locked
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <Sparkles size={14} /> Submissions Open
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
