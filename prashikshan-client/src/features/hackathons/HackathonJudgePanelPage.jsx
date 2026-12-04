import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Sliders,
  ChevronLeft,
  AlertCircle,
  CheckCircle2,
  Clock,
  Star,
  Github,
  ExternalLink,
  Video,
  FileText,
  Search,
  Filter,
  ShieldCheck,
  Award,
} from 'lucide-react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import JudgeScoreForm from './components/JudgeScoreForm';
import {
  useGetHackathonByIdQuery,
  useGetSubmissionsQuery,
} from './hackathonsApi';

export default function HackathonJudgePanelPage() {
  const { id: hackathonId } = useParams();
  const { user } = useSelector((state) => state.auth);

  const { data: hackathonData, isLoading: isHackathonLoading } = useGetHackathonByIdQuery(hackathonId);
  const { data: submissionsData, isLoading: isSubmissionsLoading, refetch: refetchSubmissions } =
    useGetSubmissionsQuery(hackathonId);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'PENDING' | 'EVALUATED'
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [evalModalOpen, setEvalModalOpen] = useState(false);

  const hackathon = hackathonData?.data;
  const submissions = submissionsData?.data || [];

  if (isHackathonLoading || isSubmissionsLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 py-8">
        <div className="h-32 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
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
        <Link to="/hackathons" className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Hackathons
          </Button>
        </Link>
      </div>
    );
  }

  // Judge / Organizer check
  const isOrganizer =
    user && (hackathon.organizer?._id === user._id || user.role === 'super_admin');
  const isJudge =
    user &&
    (hackathon.judges?.some((j) => (j._id || j) === user._id) || isOrganizer);

  if (!isJudge) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <ShieldCheck size={44} className="mx-auto text-red-500" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
          Judge Access Restricted
        </h2>
        <p className="mt-1 text-xs text-ink-500">
          This portal is reserved for designated hackathon judges and organizers.
        </p>
        <Link to={`/hackathons/${hackathonId}`} className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Return to Hackathon
          </Button>
        </Link>
      </div>
    );
  }

  // Filter submissions
  const filteredSubmissions = submissions.filter((sub) => {
    const titleMatch =
      sub.projectTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.team?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.track?.toLowerCase().includes(searchQuery.toLowerCase());

    const isEvaluatedByMe = sub.evaluationsCount > 0; // In service layer, evaluations count reflects user evaluation or total depending on isolation
    if (statusFilter === 'PENDING') return titleMatch && !isEvaluatedByMe;
    if (statusFilter === 'EVALUATED') return titleMatch && isEvaluatedByMe;
    return titleMatch;
  });

  const evaluatedCount = submissions.filter((s) => s.evaluationsCount > 0).length;
  const pendingCount = submissions.length - evaluatedCount;

  const handleOpenEvaluation = (submission) => {
    setSelectedSubmission(submission);
    setEvalModalOpen(true);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/hackathons/${hackathonId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to {hackathon.title}
        </Link>

        <Link to={`/hackathons/${hackathonId}/leaderboard`}>
          <Button variant="ghost" size="sm" className="text-xs flex items-center gap-1.5">
            <Award size={14} className="text-amber-500" /> View Leaderboard
          </Button>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-3xl border border-purple-200 bg-gradient-to-r from-purple-50 via-paper to-indigo-50/40 p-6 shadow-card dark:border-purple-900/40 dark:from-purple-950/20 dark:via-ink-900 dark:to-indigo-950/20 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                <Sliders size={12} /> Judge Portal
              </span>
              <span className="rounded-full bg-ink-100 px-3 py-1 text-[11px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-300">
                Isolated Scoring Active
              </span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              Evaluation & Scoring Panel
            </h1>
            <p className="mt-1 text-xs text-ink-500 max-w-xl">
              Score project prototypes against the hackathon criteria rubric. Your scores remain confidential and isolated until official results are published.
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="flex gap-4">
            <div className="rounded-2xl border border-ink-200 bg-paper p-4 shadow-sm dark:border-ink-800 dark:bg-ink-800/80 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                Total Projects
              </span>
              <p className="mt-1 font-display text-xl font-black text-ink-900 dark:text-white">
                {submissions.length}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-950/30 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Evaluated
              </span>
              <p className="mt-1 font-display text-xl font-black text-emerald-600 dark:text-emerald-300">
                {evaluatedCount}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-sm dark:border-amber-900/40 dark:bg-amber-950/30 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Pending
              </span>
              <p className="mt-1 font-display text-xl font-black text-amber-600 dark:text-amber-300">
                {pendingCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title, team, or track..."
            className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 pl-10 pr-4 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'PENDING', 'EVALUATED'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                statusFilter === status
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              {status === 'ALL'
                ? `All (${submissions.length})`
                : status === 'PENDING'
                ? `Pending (${pendingCount})`
                : `Evaluated (${evaluatedCount})`}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions Grid */}
      {filteredSubmissions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
          <Clock size={40} className="mx-auto text-ink-300" />
          <h3 className="mt-3 font-display text-sm font-bold text-ink-900 dark:text-white">
            No Submissions Found
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            {searchQuery
              ? 'Try modifying your search filter.'
              : 'Submissions have not been made yet or are pending completion.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredSubmissions.map((sub) => {
            const hasEvaluated = sub.evaluationsCount > 0;

            return (
              <div
                key={sub._id}
                className="flex flex-col justify-between rounded-3xl border border-ink-100 bg-paper p-6 shadow-card transition hover:border-purple-300 dark:border-ink-800 dark:hover:border-purple-800"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[11px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                      {sub.track || 'Track: Open'}
                    </span>

                    {hasEvaluated ? (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <CheckCircle2 size={12} /> Evaluated
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        <Clock size={12} /> Needs Score
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
                    {sub.projectTitle}
                  </h3>
                  <p className="text-xs font-medium text-ink-500">
                    by team <span className="font-bold text-ink-800 dark:text-ink-200">{sub.team?.name || 'Unnamed Squad'}</span>
                  </p>

                  {sub.tagline && (
                    <p className="mt-2 text-xs text-ink-600 dark:text-ink-300 italic">
                      "{sub.tagline}"
                    </p>
                  )}

                  <p className="mt-3 text-xs leading-relaxed text-ink-600 dark:text-ink-400 line-clamp-3">
                    {sub.description}
                  </p>

                  {/* Tech stack */}
                  {sub.techStack?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {sub.techStack.map((t, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-700 dark:bg-ink-800 dark:text-ink-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Links */}
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {sub.repositoryUrl && (
                      <a
                        href={sub.repositoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
                      >
                        <Github size={12} /> Repo
                      </a>
                    )}
                    {sub.liveDemoUrl && (
                      <a
                        href={sub.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-accent-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-accent-700 shadow-sm"
                      >
                        <ExternalLink size={12} /> Live Demo
                      </a>
                    )}
                    {sub.videoDemoUrl && (
                      <a
                        href={sub.videoDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
                      >
                        <Video size={12} /> Video
                      </a>
                    )}
                    {sub.presentationUrl && (
                      <a
                        href={sub.presentationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl border border-ink-200 px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-200 dark:hover:bg-ink-800"
                      >
                        <FileText size={12} /> Slides
                      </a>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-800 flex items-center justify-between">
                  <div className="text-[11px] text-ink-400">
                    Submitted: {new Date(sub.createdAt).toLocaleDateString()}
                  </div>

                  <Button
                    variant={hasEvaluated ? 'secondary' : 'accent'}
                    size="sm"
                    onClick={() => handleOpenEvaluation(sub)}
                    className="text-xs flex items-center gap-1.5"
                  >
                    <Star size={13} className={hasEvaluated ? 'text-amber-500 fill-amber-500' : ''} />
                    {hasEvaluated ? 'Edit Score' : 'Score Project'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Scoring Evaluation Modal */}
      <Modal
        open={evalModalOpen}
        onClose={() => setEvalModalOpen(false)}
        title={
          selectedSubmission
            ? `Score Project: ${selectedSubmission.projectTitle}`
            : 'Evaluation Form'
        }
      >
        {selectedSubmission && (
          <JudgeScoreForm
            hackathonId={hackathonId}
            submission={selectedSubmission}
            criteria={hackathon.judgingCriteria || []}
            onSuccess={() => {
              setEvalModalOpen(false);
              refetchSubmissions();
            }}
          />
        )}
      </Modal>
    </div>
  );
}
