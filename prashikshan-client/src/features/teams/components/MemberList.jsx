import { useState } from 'react';
import { UserPlus, Search, UserMinus, ShieldAlert, Crown, Mail, Calendar } from 'lucide-react';
import RoleBadge from './RoleBadge';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/Button';

export default function MemberList({
  members = [],
  leaderId,
  currentUserId,
  userRole = 'member',
  onInviteClick,
  onUpdateRole,
  onRemoveMember,
  isLeader = false,
}) {
  const [search, setSearch] = useState('');

  const filteredMembers = members.filter((m) => {
    const user = m.user || {};
    const name = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
    const email = (user.email || '').toLowerCase();
    const query = search.toLowerCase().trim();
    return name.includes(query) || email.includes(query);
  });

  const canManageMembers = isLeader || userRole === 'leader' || userRole === 'mentor';

  return (
    <div className="rounded-xl border border-ink-100 bg-white p-5 shadow-xs dark:border-ink-800 dark:bg-ink-900">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-ink-100 dark:border-ink-800">
        <div>
          <h3 className="text-base font-semibold text-ink-900 dark:text-white flex items-center gap-2">
            <span>Team Members</span>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              {members.length}
            </span>
          </h3>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-0.5">
            Collaborators with assigned roles, permissions, and workspace access
          </p>
        </div>

        <div className="flex items-center gap-2">
          {canManageMembers && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onInviteClick}
              className="flex items-center gap-1.5"
            >
              <UserPlus size={15} />
              <span>Add Member</span>
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="mt-4 mb-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-2.5 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search team members by name or email..."
            className="w-full rounded-lg border border-ink-200 bg-ink-50/50 py-2 pl-9 pr-3 text-xs text-ink-900 placeholder:text-ink-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-ink-700 dark:bg-ink-800/60 dark:text-white"
          />
        </div>
      </div>

      {/* Member Cards / Table */}
      <div className="divide-y divide-ink-100 dark:divide-ink-800">
        {filteredMembers.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-ink-400">No members match your search criteria.</p>
          </div>
        ) : (
          filteredMembers.map((m) => {
            const user = m.user || {};
            const uid = user._id || user.id;
            const isUserLeader = uid?.toString() === leaderId?.toString();
            const isMe = uid?.toString() === currentUserId?.toString();

            return (
              <div
                key={uid || m.role}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between transition-colors hover:bg-ink-50/50 dark:hover:bg-ink-800/30 px-2 rounded-lg"
              >
                {/* User Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative">
                    <Avatar
                      user={user}
                      size="md"
                      className="ring-2 ring-white dark:ring-ink-800"
                    />
                    {isUserLeader && (
                      <span
                        className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white shadow-xs"
                        title="Team Leader"
                      >
                        <Crown size={10} />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-ink-900 dark:text-white truncate">
                        {user.firstName} {user.lastName}
                      </span>
                      {isMe && (
                        <span className="rounded bg-ink-100 px-1.5 py-0.2 text-[10px] font-semibold text-ink-600 dark:bg-ink-800 dark:text-ink-300">
                          You
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-ink-500 dark:text-ink-400 mt-0.5">
                      <span className="flex items-center gap-1 truncate">
                        <Mail size={12} className="shrink-0" />
                        {user.email}
                      </span>
                      {m.joinedAt && (
                        <span className="hidden md:flex items-center gap-1 shrink-0 text-ink-400">
                          <Calendar size={12} />
                          {new Date(m.joinedAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Role and Actions */}
                <div className="flex items-center gap-3 self-end sm:self-center">
                  {/* Role Selector or Badge */}
                  {isLeader && !isUserLeader && onUpdateRole ? (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={m.role}
                        onChange={(e) => onUpdateRole(uid, e.target.value)}
                        className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs font-medium text-ink-800 shadow-xs focus:border-indigo-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200"
                      >
                        <option value="member">Member</option>
                        <option value="mentor">Mentor</option>
                        <option value="viewer">Viewer</option>
                        <option value="leader">Transfer Leader</option>
                      </select>
                    </div>
                  ) : (
                    <RoleBadge role={isUserLeader ? 'leader' : m.role} />
                  )}

                  {/* Remove or Leave Action */}
                  {onRemoveMember && (isLeader || isMe) && !isUserLeader && (
                    <button
                      type="button"
                      onClick={() => onRemoveMember(uid, `${user.firstName} ${user.lastName}`)}
                      className="rounded p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors"
                      title={isMe ? 'Leave Team' : 'Remove Member'}
                    >
                      <UserMinus size={15} />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
