import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Trophy,
  ChevronLeft,
  AlertCircle,
  Sparkles,
  Award,
  CheckCircle2,
  Clock,
  Share2,
} from 'lucide-react';
import Button from '../../components/Button';
import Leaderboard from './components/Leaderboard';
import CertificatePanel from './components/CertificatePanel';
import {
  useGetHackathonByIdQuery,
  useGetLeaderboardQuery,
  useGetMyTeamQuery,
} from './hackathonsApi';

export default function HackathonLeaderboardPage() {
  const { id: hackathonId } = useParams();
  const { user } = useSelector((state) => state.auth);

  const { data: hackathonData, isLoading: isHackathonLoading } = useGetHackathonByIdQuery(hackathonId);
  const { data: leaderboardData, isLoading: isLeaderboardLoading } = useGetLeaderboardQuery(hackathonId);
  const { data: myTeamData } = useGetMyTeamQuery(hackathonId);

  const hackathon = hackathonData?.data;
  const standings = leaderboardData?.data || [];
  const myTeam = myTeamData?.data;

  if (isHackathonLoading || isLeaderboardLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 py-8">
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

  const isOrganizer =
    user && (hackathon.organizer?._id === user._id || user.role === 'super_admin');
  const isParticipant = Boolean(myTeam);

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to={`/hackathons/${hackathonId}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to {hackathon.title}
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-paper to-amber-100/30 p-6 shadow-card dark:border-amber-900/40 dark:from-amber-950/20 dark:via-ink-900 dark:to-ink-900 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-amber-950">
                <Trophy size={13} /> Official Hall of Fame
              </span>
              {hackathon.resultsPublished ? (
                <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 size={12} /> Results Published
                </span>
              ) : (
                <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Clock size={12} /> Scoring Underway
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              Leaderboard & Rankings
            </h1>
            <p className="mt-1 text-xs text-ink-600 dark:text-ink-300">
              {hackathon.resultsPublished
                ? 'Congratulations to all winners and finalists! Verified credentials and certificates are now available.'
                : 'Judges are actively scoring all submitted codebases, live demos, and presentations.'}
            </p>
          </div>

          {hackathon.totalPrizePool && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-sm dark:border-amber-800 dark:bg-amber-950/40 text-center min-w-[120px]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Prize Pool
              </span>
              <p className="mt-1 font-display text-xl font-black text-amber-500 dark:text-amber-300">
                {hackathon.totalPrizePool}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Certificate Issuance & Claim Panel */}
      <CertificatePanel
        hackathonId={hackathon._id}
        isOrganizer={isOrganizer}
        isParticipant={isParticipant}
        submission={myTeam?.submission}
      />

      {/* Embedded Reusable Leaderboard */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <Leaderboard
          standings={standings}
          isPublished={hackathon.resultsPublished}
        />
      </div>
    </div>
  );
}
