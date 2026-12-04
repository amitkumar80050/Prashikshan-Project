import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Trophy,
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  Award,
  Sparkles,
  ChevronLeft,
  Share2,
  ExternalLink,
  Code2,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  FileText,
  Lock,
  ArrowRight,
  UserPlus,
  Send,
  Sliders,
} from 'lucide-react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import ProblemCard from './components/ProblemCard';
import {
  useGetHackathonByIdQuery,
  useGetProblemStatementsQuery,
  useGetMyTeamQuery,
  useCreateTeamMutation,
  useJoinTeamMutation,
  useCreateProblemStatementMutation,
  usePublishResultsMutation,
} from './hackathonsApi';

export default function HackathonDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  // Queries
  const { data: hackathonData, isLoading, refetch: refetchHackathon } = useGetHackathonByIdQuery(id);
  const { data: problemsData, refetch: refetchProblems } = useGetProblemStatementsQuery(id);
  const { data: myTeamData, refetch: refetchMyTeam } = useGetMyTeamQuery(id);

  // Mutations
  const [createTeam, { isLoading: isCreatingTeam }] = useCreateTeamMutation();
  const [joinTeam, { isLoading: isJoiningTeam }] = useJoinTeamMutation();
  const [createProblem, { isLoading: isCreatingProblem }] = useCreateProblemStatementMutation();
  const [publishResults, { isLoading: isPublishingResults }] = usePublishResultsMutation();

  // Local State
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'problems' | 'prizes' | 'teams'
  const [selectedTrackFilter, setSelectedTrackFilter] = useState('ALL');
  const [copiedLink, setCopiedLink] = useState(false);

  // Modals
  const [createTeamModalOpen, setCreateTeamModalOpen] = useState(false);
  const [joinTeamModalOpen, setJoinTeamModalOpen] = useState(false);
  const [addProblemModalOpen, setAddProblemModalOpen] = useState(false);

  // Form states
  const [teamForm, setTeamForm] = useState({
    name: '',
    projectIdea: '',
    track: '',
    problemStatementId: '',
  });
  const [joinInviteCode, setJoinInviteCode] = useState('');
  const [problemForm, setProblemForm] = useState({
    title: '',
    track: '',
    difficulty: 'Intermediate',
    description: '',
    deliverables: '',
    evaluationCriteria: '',
    maxTeams: 10,
  });

  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const hackathon = hackathonData?.data;
  const problems = problemsData?.data || [];
  const myTeam = myTeamData?.data;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 py-8">
        <div className="h-64 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 h-96 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          <div className="h-96 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
        </div>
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
        <p className="mt-1 text-xs text-ink-500">
          The requested hackathon may have been archived or removed.
        </p>
        <Link to="/hackathons" className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Hackathons
          </Button>
        </Link>
      </div>
    );
  }

  const isOrganizer =
    user && (hackathon.organizer?._id === user._id || user.role === 'super_admin');
  const isJudge =
    user &&
    (hackathon.judges?.some((j) => (j._id || j) === user._id) || isOrganizer);

  const now = new Date();
  const submissionDeadline = new Date(hackathon.submissionDeadline);
  const regDeadline = new Date(hackathon.registrationDeadline);
  const isSubmissionsLocked = now > submissionDeadline;
  const isRegOpen = now <= regDeadline && hackathon.status !== 'completed';

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCreateTeamSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      const payload = {
        hackathonId: hackathon._id,
        name: teamForm.name,
        projectIdea: teamForm.projectIdea,
        track: teamForm.track || (hackathon.tracks && hackathon.tracks[0]) || 'General',
        problemStatementId: teamForm.problemStatementId || undefined,
      };
      const res = await createTeam(payload).unwrap();
      setCreateTeamModalOpen(false);
      setFeedbackMsg({
        type: 'success',
        text: `Team "${res.data.name}" formed successfully! Invite code: ${res.data.inviteCode}`,
      });
      refetchMyTeam();
      refetchHackathon();
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to create team.',
      });
    }
  };

  const handleJoinTeamSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      const res = await joinTeam({
        hackathonId: hackathon._id,
        inviteCode: joinInviteCode.trim().toUpperCase(),
      }).unwrap();
      setJoinTeamModalOpen(false);
      setJoinInviteCode('');
      setFeedbackMsg({
        type: 'success',
        text: `Successfully joined ${res.data.name}!`,
      });
      refetchMyTeam();
      refetchHackathon();
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to join team. Check invite code.',
      });
    }
  };

  const handleAddProblemSubmit = async (e) => {
    e.preventDefault();
    setFeedbackMsg(null);
    try {
      const deliverablesArr = problemForm.deliverables
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await createProblem({
        hackathonId: hackathon._id,
        title: problemForm.title,
        track: problemForm.track || hackathon.tracks?.[0] || 'Open Innovation',
        difficulty: problemForm.difficulty,
        description: problemForm.description,
        deliverables: deliverablesArr,
        evaluationCriteria: problemForm.evaluationCriteria,
        maxTeams: Number(problemForm.maxTeams) || 10,
      }).unwrap();

      setAddProblemModalOpen(false);
      setProblemForm({
        title: '',
        track: '',
        difficulty: 'Intermediate',
        description: '',
        deliverables: '',
        evaluationCriteria: '',
        maxTeams: 10,
      });
      setFeedbackMsg({
        type: 'success',
        text: 'Problem statement published successfully!',
      });
      refetchProblems();
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to add problem statement.',
      });
    }
  };

  const handlePublishResults = async () => {
    if (
      !window.confirm(
        'Are you sure you want to finalize and publish the official hackathon leaderboard and winners?'
      )
    )
      return;

    try {
      await publishResults({ hackathonId: hackathon._id }).unwrap();
      setFeedbackMsg({
        type: 'success',
        text: 'Official Hackathon Results & Leaderboard successfully published!',
      });
      refetchHackathon();
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.data?.message || 'Failed to publish results.',
      });
    }
  };

  // Filter problems by selected track
  const filteredProblems =
    selectedTrackFilter === 'ALL'
      ? problems
      : problems.filter((p) => p.track === selectedTrackFilter);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Back button & quick navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/hackathons"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Hackathons
        </Link>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="flex items-center gap-1.5 text-xs"
          >
            <Share2 size={14} />
            {copiedLink ? 'Link Copied!' : 'Share'}
          </Button>
          {isOrganizer && (
            <Link to={`/hackathons/${hackathon._id}/edit`}>
              <Button variant="secondary" size="sm" className="text-xs">
                Edit Hackathon
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Feedback banner */}
      {feedbackMsg && (
        <div
          className={`rounded-2xl border p-4 text-xs font-medium flex items-center justify-between ${
            feedbackMsg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          <span>{feedbackMsg.text}</span>
          <button
            onClick={() => setFeedbackMsg(null)}
            className="ml-3 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-paper shadow-card dark:border-ink-800">
        <div className="relative h-60 w-full overflow-hidden sm:h-72 bg-gradient-to-br from-indigo-900 via-accent-900 to-purple-950">
          {hackathon.coverImage ? (
            <img
              src={hackathon.coverImage}
              alt={hackathon.title}
              className="h-full w-full object-cover opacity-60 mix-blend-overlay"
            />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-400/20 via-transparent to-transparent" />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/60 to-transparent dark:from-ink-900 dark:via-ink-900/60" />

          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm ${
                hackathon.status === 'submission_open' || hackathon.status === 'hacking'
                  ? 'bg-emerald-500 text-white'
                  : hackathon.status === 'published' || hackathon.status === 'registration_open'
                  ? 'bg-accent-600 text-white'
                  : hackathon.status === 'completed'
                  ? 'bg-purple-600 text-white'
                  : 'bg-amber-500 text-ink-900'
              }`}
            >
              {hackathon.status?.replace('_', ' ')}
            </span>
            <span className="rounded-full bg-paper/90 px-3 py-1 text-[11px] font-semibold text-ink-700 backdrop-blur-sm dark:bg-ink-800/90 dark:text-ink-200">
              {hackathon.mode?.toUpperCase()}
            </span>
          </div>

          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
                  {hackathon.title}
                </h1>
                <p className="mt-1 text-sm font-medium text-ink-600 dark:text-ink-300">
                  {hackathon.tagline}
                </p>
              </div>

              {hackathon.totalPrizePool && (
                <div className="rounded-2xl border border-amber-300/40 bg-amber-400/10 px-4 py-2 backdrop-blur-md dark:border-amber-500/30 dark:bg-amber-500/10">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    Prize Pool
                  </span>
                  <p className="font-display text-xl font-black text-amber-500 dark:text-amber-300">
                    {hackathon.totalPrizePool}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-2 divide-x divide-y sm:divide-y-0 sm:grid-cols-4 divide-ink-100 border-t border-ink-100 bg-ink-50/50 p-4 dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900/40 text-xs">
          <div className="p-2 sm:px-4">
            <span className="flex items-center gap-1.5 text-ink-400 font-medium">
              <Calendar size={13} /> Registration Closes
            </span>
            <span className="mt-0.5 block font-bold text-ink-900 dark:text-ink-100">
              {new Date(hackathon.registrationDeadline).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          <div className="p-2 sm:px-4">
            <span className="flex items-center gap-1.5 text-ink-400 font-medium">
              <Clock size={13} /> Submission Deadline
            </span>
            <span className="mt-0.5 block font-bold text-ink-900 dark:text-ink-100">
              {new Date(hackathon.submissionDeadline).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div className="p-2 sm:px-4">
            <span className="flex items-center gap-1.5 text-ink-400 font-medium">
              <Users size={13} /> Team Size
            </span>
            <span className="mt-0.5 block font-bold text-ink-900 dark:text-ink-100">
              {hackathon.minTeamSize} - {hackathon.maxTeamSize} Members
            </span>
          </div>

          <div className="p-2 sm:px-4">
            <span className="flex items-center gap-1.5 text-ink-400 font-medium">
              <ShieldCheck size={13} /> Registered Teams
            </span>
            <span className="mt-0.5 block font-bold text-accent-600 dark:text-accent-400 font-display">
              {hackathon.teamsCount || 0} Teams Competing
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Action Banner: Team Status & Key Links */}
      <div className="rounded-3xl border border-accent-200 bg-accent-50/40 p-5 shadow-sm dark:border-accent-900/50 dark:bg-accent-950/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-600 text-white shadow-md">
              <Sparkles size={22} />
            </div>
            <div>
              {myTeam ? (
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-400">
                      Your Registered Team
                    </span>
                    <span className="rounded-full bg-accent-200 px-2 py-0.5 text-[10px] font-bold text-accent-900 dark:bg-accent-800 dark:text-accent-200">
                      {myTeam.members?.length} Members
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink-900 dark:text-white">
                    {myTeam.name}
                  </h3>
                </div>
              ) : (
                <div>
                  <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                    {isRegOpen ? 'Join the Competition' : 'Registrations Closed'}
                  </h3>
                  <p className="text-xs text-ink-500">
                    {isRegOpen
                      ? `Form a team with friends or join an existing squad using an invite code.`
                      : 'The registration deadline for this hackathon has passed.'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {myTeam ? (
              <>
                <Link to={`/hackathons/${hackathon._id}/teams/${myTeam._id}`}>
                  <Button variant="accent" size="sm" className="text-xs flex items-center gap-1.5">
                    <Users size={14} /> Team Workspace
                  </Button>
                </Link>

                {!isSubmissionsLocked && (
                  <Link to={`/hackathons/${hackathon._id}/submit`}>
                    <Button variant="secondary" size="sm" className="text-xs flex items-center gap-1.5">
                      <Send size={14} />
                      {myTeam.hasSubmitted ? 'Edit Project' : 'Submit Project'}
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              isRegOpen && (
                <>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => setCreateTeamModalOpen(true)}
                    className="text-xs flex items-center gap-1.5"
                  >
                    <PlusCircle size={14} /> Create Team
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setJoinTeamModalOpen(true)}
                    className="text-xs flex items-center gap-1.5"
                  >
                    <UserPlus size={14} /> Join with Code
                  </Button>
                </>
              )
            )}

            {/* Leaderboard link */}
            <Link to={`/hackathons/${hackathon._id}/leaderboard`}>
              <Button variant="ghost" size="sm" className="text-xs flex items-center gap-1.5">
                <Trophy size={14} className="text-amber-500" />
                Leaderboard & Winners
              </Button>
            </Link>

            {/* Judge Panel link */}
            {isJudge && (
              <Link to={`/hackathons/${hackathon._id}/judge`}>
                <Button variant="outline" size="sm" className="text-xs flex items-center gap-1.5 border-purple-300 text-purple-700 dark:border-purple-800 dark:text-purple-300">
                  <Sliders size={14} /> Judge Panel
                </Button>
              </Link>
            )}

            {/* Organizer Publish Results */}
            {isOrganizer && !hackathon.resultsPublished && (
              <Button
                variant="accent"
                size="sm"
                onClick={handlePublishResults}
                disabled={isPublishingResults}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isPublishingResults ? 'Publishing...' : 'Publish Official Results'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="border-b border-ink-200 dark:border-ink-800">
        <div className="flex gap-8">
          {[
            { id: 'overview', label: 'Overview & Rules' },
            { id: 'problems', label: `Problem Statements (${problems.length})` },
            { id: 'prizes', label: 'Prizes & Rewards' },
            { id: 'judging', label: 'Judging Criteria' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 font-display text-sm font-semibold transition border-b-2 ${
                activeTab === tab.id
                  ? 'border-accent-600 text-accent-600 dark:border-accent-400 dark:text-accent-400'
                  : 'border-transparent text-ink-500 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
              <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                About the Hackathon
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300 whitespace-pre-line">
                {hackathon.description || 'No detailed description provided.'}
              </p>
            </div>

            {/* Tracks */}
            {hackathon.tracks?.length > 0 && (
              <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
                <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                  Tracks & Themes
                </h3>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {hackathon.tracks.map((track, i) => (
                    <div
                      key={i}
                      className="rounded-2xl border border-accent-200/60 bg-accent-50/50 px-4 py-2 text-xs font-bold text-accent-800 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-300"
                    >
                      {track}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rules & Guidelines */}
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
              <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                Rules & Code of Conduct
              </h3>
              <div className="mt-3 text-xs leading-relaxed text-ink-600 dark:text-ink-300 space-y-2 whitespace-pre-line">
                {hackathon.rules || (
                  <ul className="list-disc pl-5 space-y-1 text-xs">
                    <li>All code and prototypes must be developed during the official hackathon window.</li>
                    <li>Open-source libraries and APIs are permitted provided they are credited in your README.</li>
                    <li>Submissions must include a functioning public repository and a working live demo or video walkthrough.</li>
                    <li>Teams must strictly comply with submission deadlines. Late submissions will not be scored.</li>
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Right sidebar: Timeline */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Hackathon Timeline
              </h3>

              <div className="mt-6 space-y-6 border-l-2 border-accent-200 pl-4 dark:border-accent-900">
                <div>
                  <span className="text-[11px] font-bold text-accent-600 dark:text-accent-400">
                    Registration Opens
                  </span>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">
                    {new Date(hackathon.registrationStart).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                    Registration Closes
                  </span>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">
                    {new Date(hackathon.registrationDeadline).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400">
                    Hacking Commences
                  </span>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">
                    {new Date(hackathon.hackathonStart).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-red-600 dark:text-red-400">
                    Submission Deadline
                  </span>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">
                    {new Date(hackathon.submissionDeadline).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    Results & Awards
                  </span>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">
                    {new Date(hackathon.resultsDate).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              </div>
            </div>

            {/* Organizer Info */}
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-400">
                Organized By
              </h4>
              <div className="mt-3 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent-100 text-accent-700 font-bold dark:bg-accent-950 dark:text-accent-300">
                  {hackathon.organizer?.name?.[0] || 'O'}
                </div>
                <div>
                  <p className="text-xs font-bold text-ink-900 dark:text-white">
                    {hackathon.organizer?.name || 'Prashikshan Platform'}
                  </p>
                  <p className="text-[11px] text-ink-500">
                    {hackathon.organizer?.email || 'events@prashikshan.edu'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Problems */}
      {activeTab === 'problems' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Track filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedTrackFilter('ALL')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedTrackFilter === 'ALL'
                    ? 'bg-accent-600 text-white'
                    : 'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-200'
                }`}
              >
                All Tracks ({problems.length})
              </button>
              {hackathon.tracks?.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTrackFilter(t)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedTrackFilter === t
                      ? 'bg-accent-600 text-white'
                      : 'bg-ink-100 text-ink-700 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Organizer: Add problem */}
            {isOrganizer && (
              <Button
                variant="accent"
                size="sm"
                onClick={() => setAddProblemModalOpen(true)}
                className="text-xs flex items-center gap-1.5"
              >
                <PlusCircle size={14} /> Add Problem Statement
              </Button>
            )}
          </div>

          {filteredProblems.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
              <FileText size={36} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">
                No Problem Statements Available Yet
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                The organizers will reveal official problem challenges soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filteredProblems.map((problem) => (
                <ProblemCard
                  key={problem._id}
                  problem={problem}
                  hackathonId={hackathon._id}
                  team={myTeam}
                  onSelectSuccess={refetchMyTeam}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Prizes */}
      {activeTab === 'prizes' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {hackathon.prizes?.map((prize, idx) => (
              <div
                key={idx}
                className={`relative flex flex-col justify-between rounded-3xl border p-6 shadow-card ${
                  prize.rank === 1
                    ? 'border-amber-300 bg-gradient-to-b from-amber-50/70 to-paper dark:border-amber-700/50 dark:from-amber-950/30 dark:to-ink-900'
                    : prize.rank === 2
                    ? 'border-slate-300 bg-gradient-to-b from-slate-50/70 to-paper dark:border-slate-700/50 dark:from-slate-900/30 dark:to-ink-900'
                    : 'border-orange-300 bg-gradient-to-b from-orange-50/70 to-paper dark:border-orange-700/50 dark:from-orange-950/30 dark:to-ink-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-black uppercase tracking-wider text-ink-400">
                      Rank #{prize.rank}
                    </span>
                    <Trophy
                      size={24}
                      className={
                        prize.rank === 1
                          ? 'text-amber-500'
                          : prize.rank === 2
                          ? 'text-slate-400'
                          : 'text-amber-700'
                      }
                    />
                  </div>

                  <h4 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
                    {prize.title}
                  </h4>
                  <p className="mt-2 font-display text-2xl font-black text-accent-600 dark:text-accent-400">
                    {prize.currency} {prize.amount?.toLocaleString()}
                  </p>
                </div>

                {prize.perks && (
                  <p className="mt-4 border-t border-ink-100 pt-3 text-xs text-ink-500 dark:border-ink-800">
                    🎁 {prize.perks}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800">
            <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white">
              Verified Digital Certificates
            </h4>
            <p className="mt-1 text-xs text-ink-500">
              All validated submissions receive tamper-proof verifiable digital certificates issued by Prashikshan that can be added to LinkedIn and resumes.
            </p>
          </div>
        </div>
      )}

      {/* Tab: Judging Criteria */}
      {activeTab === 'judging' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {hackathon.judgingCriteria?.map((crit, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white">
                    {crit.name}
                  </h4>
                  <span className="rounded-full bg-accent-100 px-3 py-1 text-xs font-black text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                    {crit.weight}% Weight
                  </span>
                </div>
                <p className="mt-2 text-xs text-ink-600 dark:text-ink-400">
                  {crit.description || 'Assessed on a 1-10 scale by assigned industry judges.'}
                </p>
                <div className="mt-4 flex items-center justify-between text-[11px] text-ink-400">
                  <span>Scored up to {crit.maxScore || 10} points</span>
                  <div className="h-1.5 w-32 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
                    <div
                      className="h-full bg-accent-500 rounded-full"
                      style={{ width: `${crit.weight}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: Create Team */}
      <Modal
        open={createTeamModalOpen}
        onClose={() => setCreateTeamModalOpen(false)}
        title="Form a Hackathon Team"
      >
        <form onSubmit={handleCreateTeamSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Team Name *
            </label>
            <input
              type="text"
              required
              value={teamForm.name}
              onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
              placeholder="e.g. Neural Pioneers"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Project Idea / Tagline
            </label>
            <input
              type="text"
              value={teamForm.projectIdea}
              onChange={(e) => setTeamForm({ ...teamForm, projectIdea: e.target.value })}
              placeholder="e.g. AI-driven disaster response system"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Track
            </label>
            <select
              value={teamForm.track}
              onChange={(e) => setTeamForm({ ...teamForm, track: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              {hackathon.tracks?.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Problem Statement (Optional, can pick later)
            </label>
            <select
              value={teamForm.problemStatementId}
              onChange={(e) =>
                setTeamForm({ ...teamForm, problemStatementId: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              <option value="">Select a challenge...</option>
              {problems.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title} ({p.track})
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setCreateTeamModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" size="sm" type="submit" disabled={isCreatingTeam}>
              {isCreatingTeam ? 'Creating...' : 'Register Team'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Join Team */}
      <Modal
        open={joinTeamModalOpen}
        onClose={() => setJoinTeamModalOpen(false)}
        title="Join Existing Team"
      >
        <form onSubmit={handleJoinTeamSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Invite Code *
            </label>
            <p className="text-[11px] text-ink-400">
              Ask your team leader for the 6-character code (e.g. HCK-AB12CD).
            </p>
            <input
              type="text"
              required
              value={joinInviteCode}
              onChange={(e) => setJoinInviteCode(e.target.value)}
              placeholder="HCK-XXXXXX"
              className="mt-2 w-full uppercase tracking-wider font-mono rounded-xl border border-ink-200 bg-paper px-3 py-2 text-sm outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setJoinTeamModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" size="sm" type="submit" disabled={isJoiningTeam}>
              {isJoiningTeam ? 'Joining...' : 'Join Squad'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Add Problem Statement (Organizer) */}
      <Modal
        open={addProblemModalOpen}
        onClose={() => setAddProblemModalOpen(false)}
        title="Create Problem Statement"
      >
        <form onSubmit={handleAddProblemSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Problem Title *
            </label>
            <input
              type="text"
              required
              value={problemForm.title}
              onChange={(e) => setProblemForm({ ...problemForm, title: e.target.value })}
              placeholder="e.g. Decentralized Green Energy Trading"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Track
              </label>
              <select
                value={problemForm.track}
                onChange={(e) => setProblemForm({ ...problemForm, track: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              >
                {hackathon.tracks?.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Difficulty
              </label>
              <select
                value={problemForm.difficulty}
                onChange={(e) =>
                  setProblemForm({ ...problemForm, difficulty: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Description & Problem Context *
            </label>
            <textarea
              required
              rows={3}
              value={problemForm.description}
              onChange={(e) =>
                setProblemForm({ ...problemForm, description: e.target.value })
              }
              placeholder="Describe background, requirements, real-world pain points..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Deliverables (comma separated)
            </label>
            <input
              type="text"
              value={problemForm.deliverables}
              onChange={(e) =>
                setProblemForm({ ...problemForm, deliverables: e.target.value })
              }
              placeholder="GitHub repo, live deployment, presentation deck, architecture diagram"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setAddProblemModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" size="sm" type="submit" disabled={isCreatingProblem}>
              {isCreatingProblem ? 'Publishing...' : 'Publish Problem'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
