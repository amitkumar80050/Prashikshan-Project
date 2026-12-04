import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users2,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  ArrowRight,
  FolderKanban,
  FileText,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useGetTeamsQuery, useCreateTeamMutation } from './teamApi';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/Button';
import Avatar from '../../components/ui/Avatar';
import RoleBadge from './components/RoleBadge';
import CreateTeamModal from './components/CreateTeamModal';

export default function TeamsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: teams = [], isLoading, isError, refetch } = useGetTeamsQuery({
    search: search.trim() || undefined,
    status: statusFilter || undefined,
  });

  const [createTeam, { isLoading: isCreating }] = useCreateTeamMutation();

  // Aggregate dashboard stats
  const totalTeams = teams.length;
  let totalTasks = 0;
  let doneTasks = 0;
  let totalMembers = 0;

  for (const t of teams) {
    if (t.taskStats) {
      totalTasks += t.taskStats.total || 0;
      doneTasks += t.taskStats.done || 0;
    }
    totalMembers += t.members?.length || 1;
  }

  const overallProgress = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const handleCreateTeam = async (formData) => {
    await createTeam(formData).unwrap();
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner / Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 p-6 text-white shadow-md sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-xs mb-3">
            <Sparkles size={14} />
            <span>Module 25 • Team Collaboration & Coordination</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Team Workspaces & Collaboration
          </h1>
          <p className="mt-2 text-sm text-indigo-100/90 leading-relaxed">
            Coordinate projects with peer students, industry mentors, and faculty. Assign tasks on dynamic Kanban boards, exchange messages in live group chat, and share project deliverables securely.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsCreateOpen(true)}
              className="bg-white text-black hover:bg-indigo-50 font-semibold shadow-sm flex items-center gap-1.5"
            >
              <Plus size={16} />
              <span>Create New Team</span>
            </Button>
          </div>
        </div>

        {/* Decorative background shapes */}
        <div className="absolute -right-10 -bottom-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute right-32 top-0 h-48 w-48 rounded-full bg-blue-500/20 blur-2xl" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">My Teams</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <Users2 size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">{totalTeams}</p>
          <span className="text-[11px] text-ink-400">Active workspaces</span>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Total Tasks</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <FolderKanban size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">{totalTasks}</p>
          <span className="text-[11px] text-ink-400">{doneTasks} completed across teams</span>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Collaborators</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Users2 size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">{totalMembers}</p>
          <span className="text-[11px] text-ink-400">Team members connected</span>
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Delivery Velocity</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 size={16} />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-ink-900 dark:text-white">{overallProgress}%</p>
          <span className="text-[11px] text-ink-400">Overall task completion rate</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3 top-2.5 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search teams by name..."
            className="w-full rounded-lg border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-3 text-xs text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-800 focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Teams Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-xl bg-ink-100 dark:bg-ink-800" />
          ))}
        </div>
      ) : teams.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center dark:border-ink-800 dark:bg-ink-900">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 mb-3">
            <Users2 size={28} />
          </div>
          <h3 className="text-base font-bold text-ink-900 dark:text-white">No collaboration teams yet</h3>
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400 max-w-sm">
            Create your first team to assign tasks, share documents, and collaborate in real-time group chat.
          </p>
          <Button
            type="button"
            variant="primary"
            onClick={() => setIsCreateOpen(true)}
            className="mt-4 flex items-center gap-1.5"
          >
            <Plus size={16} />
            <span>Create a Team</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => {
            const stats = team.taskStats || { total: 0, done: 0, in_progress: 0, todo: 0 };
            const progress = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0;
            const isUserLeader = team.leader?._id?.toString() === user?.id?.toString() || team.leader === user?.id;

            return (
              <div
                key={team._id}
                className="group flex flex-col justify-between rounded-xl border border-ink-100 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md dark:border-ink-800 dark:bg-ink-900 dark:hover:border-indigo-700"
              >
                <div>
                  {/* Card Header: Status & Role */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {team.status || 'Active'}
                    </span>

                    <RoleBadge role={isUserLeader ? 'leader' : 'member'} size="xs" />
                  </div>

                  {/* Team Name & Description */}
                  <h3 className="text-base font-bold text-ink-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                    {team.name}
                  </h3>
                  <p className="mt-1 text-xs text-ink-500 dark:text-ink-400 line-clamp-2 min-h-[32px]">
                    {team.description || 'Dedicated collaboration workspace.'}
                  </p>

                  {/* Tags */}
                  {Array.isArray(team.tags) && team.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {team.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-ink-50 px-2 py-0.5 text-[10px] font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300"
                        >
                          #{tag}
                        </span>
                      ))}
                      {team.tags.length > 3 && (
                        <span className="text-[10px] text-ink-400 self-center">
                          +{team.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Task Progress Bar */}
                  <div className="mt-4 pt-3 border-t border-ink-100 dark:border-ink-800">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-ink-500 dark:text-ink-400 font-medium">Task Completion</span>
                      <span className="font-bold text-ink-800 dark:text-ink-200">
                        {stats.done} / {stats.total} ({progress}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-ink-100 dark:bg-ink-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Footer: Members Avatars & Open Link */}
                <div className="mt-5 flex items-center justify-between pt-3 border-t border-ink-100 dark:border-ink-800">
                  {/* Member avatars stack */}
                  <div className="flex -space-x-2 overflow-hidden">
                    {team.members?.slice(0, 4).map((m, idx) => (
                      <div key={idx} className="inline-block ring-2 ring-white dark:ring-ink-900 rounded-full">
                        <Avatar user={m.user} size="xs" />
                      </div>
                    ))}
                    {(team.members?.length || 0) > 4 && (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-200 text-[10px] font-bold text-ink-700 dark:bg-ink-700 dark:text-ink-200 ring-2 ring-white dark:ring-ink-900">
                        +{team.members.length - 4}
                      </span>
                    )}
                  </div>

                  {/* Open Workspace Link */}
                  <Link
                    to={`/teams/${team._id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                  >
                    <span>Open Workspace</span>
                    <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Team Modal */}
      <CreateTeamModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateTeam}
        isLoading={isCreating}
      />
    </div>
  );
}
