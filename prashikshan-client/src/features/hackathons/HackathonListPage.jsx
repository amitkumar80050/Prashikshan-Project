import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Sparkles,
  Trophy,
  Users,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  Search,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import Button from '../../components/Button';
import { useGetHackathonsQuery } from './hackathonsApi';

const STATUS_CONFIG = {
  registration_open: {
    label: 'Registration Open',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  },
  hacking_live: {
    label: 'Hacking Live 🚀',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 animate-pulse',
  },
  judging: {
    label: 'Judging Underway',
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  },
  completed: {
    label: 'Winners Announced',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  },
};

export default function HackathonListPage() {
  const { user } = useSelector((state) => state.auth);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data, isLoading } = useGetHackathonsQuery({
    search: search.trim() || undefined,
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });

  const hackathons = data?.data || [];

  const canCreate =
    user && ['super_admin', 'college_admin', 'company_hr', 'trainer', 'mentor'].includes(user.role);

  const fallbackBanner =
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-gradient-to-r from-amber-600 via-orange-600 to-rose-700 p-6 text-white shadow-card sm:p-8 dark:border-ink-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
            <Trophy size={14} className="text-amber-300" /> Build, Innovate & Win
          </div>
          <h1 className="mt-3 font-display text-2xl font-black tracking-tight sm:text-3xl md:text-4xl">
            National & Global Hackathons
          </h1>
          <p className="mt-2 text-sm text-white/90 sm:text-base">
            Solve industry problem statements, form teams, build working prototypes, and pitch to leading tech judges for cash rewards and direct internship offers.
          </p>

          {canCreate && (
            <div className="mt-5">
              <Link to="/hackathons/create">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white text-orange-700 hover:bg-white/90 border-transparent font-bold shadow-sm"
                >
                  <Plus size={16} className="mr-1 inline" /> Host a Hackathon
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Ambient background decoration */}
        <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 right-40 h-60 w-60 rounded-full bg-amber-400/20 blur-2xl" />
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-paper p-3 shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            type="text"
            placeholder="Search hackathons by theme, title, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-ink-100 bg-paper py-2 pl-9 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-ink-100 bg-paper p-1 dark:border-ink-800 dark:bg-ink-900">
          {[
            { id: 'all', label: 'All' },
            { id: 'registration_open', label: 'Registration Open' },
            { id: 'hacking_live', label: 'Hacking Live' },
            { id: 'completed', label: 'Completed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hackathons Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-3xl border border-ink-100 bg-ink-50/50 dark:border-ink-800 dark:bg-ink-900/50"
            />
          ))}
        </div>
      ) : hackathons.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 p-12 text-center dark:border-ink-800">
          <Trophy size={40} className="mx-auto text-ink-300 dark:text-ink-600" />
          <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
            No hackathons found
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            Check back soon or create your own hackathon for collegiate builders.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hackathons.map((hck) => {
            const statusMeta = STATUS_CONFIG[hck.status] || STATUS_CONFIG.registration_open;
            return (
              <article
                key={hck._id}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-ink-100 bg-paper transition-all duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-card-hover dark:border-ink-800 dark:bg-ink-900"
              >
                <div>
                  {/* Banner */}
                  <div className="relative h-48 w-full overflow-hidden bg-ink-900">
                    <img
                      src={hck.bannerUrl || fallbackBanner}
                      alt={hck.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = fallbackBanner;
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Status Badge */}
                    <div className="absolute left-3.5 top-3.5">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold shadow-sm backdrop-blur-md ${statusMeta.badge}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    {/* Prize Pool Badge */}
                    <div className="absolute right-3.5 top-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-amber-950 shadow-md">
                        <Trophy size={13} /> {hck.prizePool?.total || 'Prizes'}
                      </span>
                    </div>

                    {/* Theme Overlay */}
                    <div className="absolute bottom-3 left-3.5 text-white">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                        {hck.theme}
                      </p>
                      <p className="text-xs text-white/80">
                        Mode: <span className="capitalize font-semibold">{hck.mode}</span>
                      </p>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5">
                    <h3 className="line-clamp-2 font-display text-base font-bold text-ink-900 transition-colors group-hover:text-orange-600 dark:text-white">
                      <Link to={`/hackathons/${hck._id}`}>{hck.title}</Link>
                    </h3>

                    <p className="mt-1.5 line-clamp-2 text-xs text-ink-600 dark:text-ink-300">
                      {hck.tagline || hck.description}
                    </p>

                    {/* Meta stats */}
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-ink-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} className="text-ink-400" />
                        {new Date(hck.startDate).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <Users size={13} className="text-ink-400" />
                        {hck.minTeamSize}-{hck.maxTeamSize} Members / Team
                      </span>

                      <span className="inline-flex items-center gap-1 text-accent-600 font-semibold">
                        {hck.totalTeams || 0} Teams
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="flex items-center justify-between border-t border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/50">
                  {hck.isRegistered ? (
                    <Link
                      to={`/hackathons/${hck._id}/teams/${hck.myTeam?._id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400"
                    >
                      <CheckCircle2 size={14} /> My Team Workspace
                    </Link>
                  ) : (
                    <span className="text-xs font-semibold text-ink-600 dark:text-ink-400">
                      Registration Open
                    </span>
                  )}

                  <Link
                    to={`/hackathons/${hck._id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700 hover:underline dark:text-orange-400"
                  >
                    View Details <ArrowRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
