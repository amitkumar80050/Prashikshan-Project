import { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  FolderKanban,
  MessageSquare,
  FileText,
  Users,
  LayoutDashboard,
  Plus,
  UserPlus,
  Upload,
  Calendar,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag,
  Shield,
  Crown,
} from 'lucide-react';
import {
  useGetTeamQuery,
  useGetTeamTasksQuery,
  useGetTeamMessagesQuery,
  useGetTeamFilesQuery,
  useCreateTeamTaskMutation,
  useUpdateTeamTaskMutation,
  useMoveTeamTaskMutation,
  useDeleteTeamTaskMutation,
  useAddTeamTaskCommentMutation,
  useSendTeamMessageMutation,
  useUploadTeamFileMutation,
  useDeleteTeamFileMutation,
  useAddTeamMemberMutation,
  useUpdateMemberRoleMutation,
  useRemoveTeamMemberMutation,
} from './teamApi';
import { getSocket } from '../../services/socket';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/Button';
import Avatar from '../../components/ui/Avatar';
import RoleBadge from './components/RoleBadge';
import TaskBoard from './components/TaskBoard';
import FileUploader from './components/FileUploader';
import ChatPanel from './components/ChatPanel';
import MemberList from './components/MemberList';
import InviteMemberModal from './components/InviteMemberModal';
import TaskModal from './components/TaskModal';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks (Kanban)', icon: FolderKanban },
  { id: 'chat', label: 'Group Chat', icon: MessageSquare },
  { id: 'files', label: 'Files', icon: FileText },
  { id: 'members', label: 'Members', icon: Users },
];

export default function TeamDetailPage() {
  const { teamId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';
  const { user } = useAuth();

  // Queries
  const {
    data: team,
    isLoading: isTeamLoading,
    isError: isTeamError,
    error: teamError,
    refetch: refetchTeam,
  } = useGetTeamQuery(teamId);

  const { data: tasks = [], refetch: refetchTasks } = useGetTeamTasksQuery({ teamId });
  const { data: messages = [], refetch: refetchMessages } = useGetTeamMessagesQuery({ teamId });
  const { data: files = [], refetch: refetchFiles } = useGetTeamFilesQuery({ teamId });

  // Mutations
  const [createTask, { isLoading: isCreatingTask }] = useCreateTeamTaskMutation();
  const [updateTask] = useUpdateTeamTaskMutation();
  const [moveTask] = useMoveTeamTaskMutation();
  const [deleteTask] = useDeleteTeamTaskMutation();
  const [addComment] = useAddTeamTaskCommentMutation();

  const [sendMessage, { isLoading: isSendingMessage }] = useSendTeamMessageMutation();
  const [uploadFile, { isLoading: isUploadingFile }] = useUploadTeamFileMutation();
  const [deleteFile] = useDeleteTeamFileMutation();

  const [addMember, { isLoading: isAddingMember }] = useAddTeamMemberMutation();
  const [updateMemberRole] = useUpdateMemberRoleMutation();
  const [removeMember] = useRemoveTeamMemberMutation();

  // Modals state
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);

  // Socket.io Real-time event listeners for workspace synchronization
  useEffect(() => {
    if (!teamId) return;
    const socket = getSocket();

    socket.emit('team:join', teamId);

    const handleTaskChange = () => refetchTasks();
    const handleMessageChange = () => refetchMessages();
    const handleFileChange = () => refetchFiles();
    const handleTeamChange = () => {
      refetchTeam();
      refetchTasks();
    };

    socket.on('team:task:created', handleTaskChange);
    socket.on('team:task:updated', handleTaskChange);
    socket.on('team:task:moved', handleTaskChange);
    socket.on('team:task:deleted', handleTaskChange);
    socket.on('team:task:commented', handleTaskChange);

    socket.on('team:message:new', handleMessageChange);
    socket.on('team:file:added', handleFileChange);
    socket.on('team:file:deleted', handleFileChange);

    socket.on('team:member:added', handleTeamChange);
    socket.on('team:member:removed', handleTeamChange);
    socket.on('team:member:role_updated', handleTeamChange);
    socket.on('team:updated', handleTeamChange);

    return () => {
      socket.emit('team:leave', teamId);
      socket.off('team:task:created', handleTaskChange);
      socket.off('team:task:updated', handleTaskChange);
      socket.off('team:task:moved', handleTaskChange);
      socket.off('team:task:deleted', handleTaskChange);
      socket.off('team:task:commented', handleTaskChange);
      socket.off('team:message:new', handleMessageChange);
      socket.off('team:file:added', handleFileChange);
      socket.off('team:file:deleted', handleFileChange);
      socket.off('team:member:added', handleTeamChange);
      socket.off('team:member:removed', handleTeamChange);
      socket.off('team:member:role_updated', handleTeamChange);
      socket.off('team:updated', handleTeamChange);
    };
  }, [teamId, refetchTasks, refetchMessages, refetchFiles, refetchTeam]);

  if (isTeamLoading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        <p className="text-sm font-medium text-ink-500">Loading team workspace...</p>
      </div>
    );
  }

  if (isTeamError) {
    const status = teamError?.status;
    const msg = teamError?.data?.message || teamError?.message || 'Failed to load team workspace.';
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/50 p-12 text-center dark:border-red-900/60 dark:bg-red-950/20">
        <AlertCircle size={36} className="text-red-500 mb-3" />
        <h3 className="text-lg font-bold text-red-900 dark:text-red-300">Access Restricted</h3>
        <p className="mt-1 text-sm text-red-700 dark:text-red-400 max-w-md">{msg}</p>
        <Link to="/teams" className="mt-4">
          <Button variant="secondary" className="flex items-center gap-1.5">
            <ArrowLeft size={16} />
            <span>Back to My Teams</span>
          </Button>
        </Link>
      </div>
    );
  }

  const isLeader =
    team.leader?._id?.toString() === user?.id?.toString() ||
    team.leader === user?.id ||
    user?.role === 'super_admin';

  const userRole = team.userRole || (isLeader ? 'leader' : 'member');
  const canManage = isLeader || userRole === 'leader' || userRole === 'mentor';

  const stats = team.stats || {
    totalTasks: tasks.length,
    done: tasks.filter((t) => t.status === 'done').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    review: tasks.filter((t) => t.status === 'review').length,
  };

  const progressPercent = stats.totalTasks > 0 ? Math.round((stats.done / stats.totalTasks) * 100) : 0;

  const handleTabChange = (tabId) => {
    setSearchParams({ tab: tabId });
  };

  const handleSaveTask = async (taskData) => {
    if (taskData.taskId) {
      await updateTask({ teamId, taskId: taskData.taskId, ...taskData }).unwrap();
    } else {
      await createTask({ teamId, ...taskData }).unwrap();
    }
  };

  const handleMoveTask = async (taskId, status) => {
    await moveTask({ teamId, taskId, status }).unwrap();
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask({ teamId, taskId }).unwrap();
    }
  };

  const handleAddComment = async (taskId, text) => {
    await addComment({ teamId, taskId, text }).unwrap();
  };

  const handleSendMessage = async (msgData) => {
    await sendMessage({ teamId, ...msgData }).unwrap();
  };

  const handleUploadFile = async (formData) => {
    await uploadFile({ teamId, formData }).unwrap();
  };

  const handleDeleteFile = async (fileId) => {
    if (window.confirm('Are you sure you want to delete this file from the workspace?')) {
      await deleteFile({ teamId, fileId }).unwrap();
    }
  };

  const handleInviteMember = async ({ email, role }) => {
    await addMember({ teamId, email, role }).unwrap();
  };

  const handleUpdateRole = async (memberId, role) => {
    await updateMemberRole({ teamId, memberId, role }).unwrap();
  };

  const handleRemoveMember = async (memberId, name) => {
    const isMe = memberId === user?.id;
    const confirmMsg = isMe
      ? 'Are you sure you want to leave this team?'
      : `Are you sure you want to remove ${name} from this team?`;
    if (window.confirm(confirmMsg)) {
      await removeMember({ teamId, memberId }).unwrap();
    }
  };

  return (
    <div className="space-y-6">
      {/* Navigation Breadcrumb & Back */}
      <div className="flex items-center justify-between">
        <Link
          to="/teams"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to All Teams</span>
        </Link>
      </div>

      {/* Team Header Banner */}
      <div className="rounded-2xl border border-ink-100 bg-white p-6 shadow-xs dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {team.status || 'Active'}
              </span>

              <RoleBadge role={userRole} />

              {team.project && (
                <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  Project: {team.project.title}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold text-ink-900 dark:text-white sm:text-3xl">
              {team.name}
            </h1>
            <p className="text-sm text-ink-600 dark:text-ink-300 leading-relaxed">
              {team.description || 'Dedicated workspace for team collaboration and task coordination.'}
            </p>

            {/* Tags */}
            {Array.isArray(team.tags) && team.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {team.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-ink-50 px-2.5 py-0.5 text-xs font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            {canManage && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setIsInviteOpen(true)}
                className="flex items-center gap-1.5"
              >
                <UserPlus size={15} />
                <span>Add Member</span>
              </Button>
            )}

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setIsNewTaskOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>Create Task</span>
            </Button>
          </div>
        </div>

        {/* Tab Navigation Navigation Bar */}
        <div className="mt-6 flex overflow-x-auto border-t border-ink-100 pt-3 dark:border-ink-800 gap-2">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            let badgeCount = null;
            if (id === 'tasks') badgeCount = tasks.length;
            if (id === 'chat') badgeCount = messages.length;
            if (id === 'files') badgeCount = files.length;
            if (id === 'members') badgeCount = team.members?.length || 1;

            return (
              <button
                key={id}
                type="button"
                onClick={() => handleTabChange(id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
                {badgeCount !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Metrics summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Total Tasks</span>
              <p className="mt-1 text-2xl font-bold text-ink-900 dark:text-white">{stats.totalTasks}</p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-ink-100 dark:bg-ink-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] text-ink-400 mt-1 block">{progressPercent}% completed</span>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Tasks In Progress</span>
              <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
                {tasks.filter((t) => t.status === 'in_progress').length}
              </p>
              <span className="text-[11px] text-ink-400">Active workflows</span>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Files Shared</span>
              <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">{files.length}</p>
              <span className="text-[11px] text-ink-400">Documents & resources</span>
            </div>

            <div className="rounded-xl border border-ink-100 bg-white p-4 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <span className="text-xs font-semibold text-ink-500 dark:text-ink-400">Team Chat</span>
              <p className="mt-1 text-2xl font-bold text-purple-600 dark:text-purple-400">{messages.length}</p>
              <span className="text-[11px] text-ink-400">Messages exchanged</span>
            </div>
          </div>

          {/* Quick Previews: Tasks & Members */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Active Tasks Preview */}
            <div className="lg:col-span-2 rounded-xl border border-ink-100 bg-white p-5 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <div className="flex items-center justify-between pb-3 border-b border-ink-100 dark:border-ink-800 mb-4">
                <h3 className="text-sm font-bold text-ink-900 dark:text-white flex items-center gap-2">
                  <FolderKanban size={16} className="text-indigo-600" />
                  <span>Recent Tasks</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleTabChange('tasks')}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  View Kanban Board →
                </button>
              </div>

              {tasks.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-400">No tasks created yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {tasks.slice(0, 5).map((t) => (
                    <div
                      key={t._id}
                      onClick={() => handleTabChange('tasks')}
                      className="flex items-center justify-between p-3 rounded-lg border border-ink-100 bg-ink-50/50 hover:bg-ink-100/60 dark:border-ink-800 dark:bg-ink-800/40 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            t.status === 'done'
                              ? 'bg-emerald-500'
                              : t.status === 'in_progress'
                              ? 'bg-amber-500'
                              : t.status === 'review'
                              ? 'bg-purple-500'
                              : 'bg-blue-500'
                          }`}
                        />
                        <span className="text-xs font-medium text-ink-900 dark:text-white truncate">
                          {t.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Avatar user={t.assignee} size="xs" />
                        <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-200">
                          {t.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Team Members Summary */}
            <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-xs dark:border-ink-800 dark:bg-ink-900">
              <div className="flex items-center justify-between pb-3 border-b border-ink-100 dark:border-ink-800 mb-4">
                <h3 className="text-sm font-bold text-ink-900 dark:text-white flex items-center gap-2">
                  <Users size={16} className="text-indigo-600" />
                  <span>Team ({team.members?.length || 1})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleTabChange('members')}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Manage →
                </button>
              </div>

              <div className="space-y-3">
                {team.members?.map((m) => {
                  const u = m.user || {};
                  return (
                    <div key={u._id || m.role} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Avatar user={u} size="xs" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-ink-900 dark:text-white truncate">
                            {u.firstName} {u.lastName}
                          </p>
                          <span className="text-[10px] text-ink-400 block truncate">{u.email}</span>
                        </div>
                      </div>
                      <RoleBadge role={m.role} size="xs" showIcon={false} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Tasks (Kanban) */}
      {activeTab === 'tasks' && (
        <TaskBoard
          tasks={tasks}
          members={team.members || []}
          currentUserId={user?.id}
          onSaveTask={handleSaveTask}
          onMoveTask={handleMoveTask}
          onDeleteTask={handleDeleteTask}
          onAddComment={handleAddComment}
          isLoading={isCreatingTask}
          canManage={canManage}
        />
      )}

      {/* Tab: Chat */}
      {activeTab === 'chat' && (
        <ChatPanel
          teamId={teamId}
          messages={messages}
          currentUserId={user?.id}
          currentUser={user}
          onSendMessage={handleSendMessage}
          onFileUpload={handleUploadFile}
          isSending={isSendingMessage}
        />
      )}

      {/* Tab: Files */}
      {activeTab === 'files' && (
        <FileUploader
          files={files}
          currentUserId={user?.id}
          isLeader={isLeader}
          onUpload={handleUploadFile}
          onDelete={handleDeleteFile}
          isLoading={isUploadingFile}
        />
      )}

      {/* Tab: Members */}
      {activeTab === 'members' && (
        <MemberList
          members={team.members || []}
          leaderId={team.leader?._id || team.leader}
          currentUserId={user?.id}
          userRole={userRole}
          onInviteClick={() => setIsInviteOpen(true)}
          onUpdateRole={handleUpdateRole}
          onRemoveMember={handleRemoveMember}
          isLeader={isLeader}
        />
      )}

      {/* Invite Member Modal */}
      <InviteMemberModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
        onInvite={handleInviteMember}
        isLoading={isAddingMember}
      />

      {/* Create Task Modal */}
      <TaskModal
        isOpen={isNewTaskOpen}
        onClose={() => setIsNewTaskOpen(false)}
        onSave={handleSaveTask}
        members={team.members || []}
        isLoading={isCreatingTask}
      />
    </div>
  );
}
