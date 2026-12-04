import { useState } from 'react';
import { Search, Users, User, X, Check, MessageSquare, Briefcase, Sparkles } from 'lucide-react';
import {
  useCreateDirectChatMutation,
  useCreateGroupChatMutation,
  useCreateTeamChatMutation,
  useSearchChatUsersQuery,
} from './chatApi';
import { useGetTeamsQuery } from '../teams/teamApi';
import Modal from '../../components/Modal';
import Button from '../../components/Button';

export default function NewChatModal({ open, onClose, onCreated }) {
  const [tab, setTab] = useState('direct'); // 'direct' | 'group' | 'team'
  const [searchQuery, setSearchQuery] = useState('');

  // Group creation state
  const [groupTitle, setGroupTitle] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  const { data: users = [], isLoading: isSearching } = useSearchChatUsersQuery(searchQuery, {
    skip: !open || tab === 'team',
  });

  const { data: teams = [], isLoading: isTeamsLoading } = useGetTeamsQuery(undefined, {
    skip: !open || tab !== 'team',
  });

  const [createDirect, { isLoading: isCreatingDirect }] = useCreateDirectChatMutation();
  const [createGroup, { isLoading: isCreatingGroup }] = useCreateGroupChatMutation();
  const [createTeamChat, { isLoading: isCreatingTeam }] = useCreateTeamChatMutation();
  const [errorNotice, setErrorNotice] = useState('');

  const handleStartDirect = async (targetUserId) => {
    setErrorNotice('');
    try {
      const res = await createDirect(targetUserId).unwrap();
      const chat = res.data || res;
      onCreated(chat);
    } catch (err) {
      setErrorNotice(err?.data?.message || 'Could not start direct chat.');
    }
  };

  const handleOpenTeamChat = async (teamId) => {
    setErrorNotice('');
    try {
      const res = await createTeamChat(teamId).unwrap();
      const chat = res.data || res;
      onCreated(chat);
    } catch (err) {
      setErrorNotice(err?.data?.message || 'Could not open team chat.');
    }
  };

  const handleToggleUserSelection = (userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setErrorNotice('');

    if (!groupTitle.trim()) {
      setErrorNotice('Please provide a group title.');
      return;
    }
    if (selectedUserIds.length < 2) {
      setErrorNotice('Please select at least 2 other members for the group.');
      return;
    }

    try {
      const res = await createGroup({
        title: groupTitle.trim(),
        participantIds: selectedUserIds,
      }).unwrap();

      const chat = res.data || res;
      onCreated(chat);
      setGroupTitle('');
      setSelectedUserIds([]);
    } catch (err) {
      setErrorNotice(err?.data?.message || 'Could not create group chat.');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Start a Conversation">
      <div className="space-y-4">
        {/* Tab switch */}
        <div className="flex rounded-xl bg-ink-50 p-1">
          <button
            type="button"
            onClick={() => setTab('direct')}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              tab === 'direct' ? 'bg-white text-ink-900 shadow-xs' : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <User size={14} /> Direct
          </button>
          <button
            type="button"
            onClick={() => setTab('group')}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              tab === 'group' ? 'bg-white text-ink-900 shadow-xs' : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <Users size={14} /> Group
          </button>
          <button
            type="button"
            onClick={() => setTab('team')}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
              tab === 'team' ? 'bg-white text-ink-900 shadow-xs' : 'text-ink-600 hover:text-ink-900'
            }`}
          >
            <Briefcase size={14} /> Team Channel
          </button>
        </div>

        {errorNotice && (
          <div className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
            {errorNotice}
          </div>
        )}

        {/* Tab 1: Direct Message */}
        {tab === 'direct' && (
          <div className="space-y-3">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people by name or email..."
                className="w-full rounded-xl border border-ink-100 bg-white py-2 pl-9 pr-3 text-xs text-ink-900 outline-none focus:border-violet-500"
              />
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-ink-50 rounded-xl border border-ink-100 bg-white">
              {isSearching ? (
                <p className="p-4 text-center text-xs text-ink-400">Searching directory...</p>
              ) : users.length === 0 ? (
                <p className="p-4 text-center text-xs text-ink-400">
                  {searchQuery ? 'No users found matching that name.' : 'Type to search members across Prashikshan.'}
                </p>
              ) : (
                users.map((u) => {
                  const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User';
                  return (
                    <button
                      key={u._id}
                      type="button"
                      disabled={isCreatingDirect}
                      onClick={() => handleStartDirect(u._id)}
                      className="flex w-full items-center justify-between p-3 text-left hover:bg-violet-50/70 transition disabled:opacity-50"
                    >
                      <div className="flex items-center gap-2.5">
                        {u.profile?.avatar ? (
                          <img
                            src={u.profile.avatar}
                            alt={name}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="grid h-8 w-8 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
                            {name[0]}
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-semibold text-ink-900">{name}</p>
                          <p className="text-[10px] text-ink-500">{u.email}</p>
                        </div>
                      </div>
                      <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-medium capitalize text-ink-600">
                        {u.role?.replace('_', ' ')}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Group Chat */}
        {tab === 'group' && (
          <form onSubmit={handleCreateGroup} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700 mb-1">
                Group Title
              </label>
              <input
                type="text"
                required
                value={groupTitle}
                onChange={(e) => setGroupTitle(e.target.value)}
                placeholder="e.g. AI Capstone Discussion, Web Dev Mentorship"
                className="w-full rounded-xl border border-ink-100 bg-white py-2 px-3 text-xs text-ink-900 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 mb-1">
                Select Members ({selectedUserIds.length} selected)
              </label>
              <div className="relative mb-2">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter users..."
                  className="w-full rounded-xl border border-ink-100 bg-white py-1.5 pl-8 pr-3 text-xs text-ink-900 outline-none"
                />
              </div>

              <div className="max-h-48 overflow-y-auto divide-y divide-ink-50 rounded-xl border border-ink-100 bg-white">
                {users.map((u) => {
                  const isChecked = selectedUserIds.includes(u._id);
                  const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User';
                  return (
                    <div
                      key={u._id}
                      onClick={() => handleToggleUserSelection(u._id)}
                      className={`flex items-center justify-between p-2.5 cursor-pointer text-xs transition ${
                        isChecked ? 'bg-violet-50' : 'hover:bg-ink-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="grid h-7 w-7 place-items-center rounded-full bg-violet-100 text-xs font-bold text-violet-800">
                          {name[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-ink-900">{name}</p>
                          <p className="text-[10px] text-ink-400 capitalize">{u.role?.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div
                        className={`grid h-5 w-5 place-items-center rounded-md border ${
                          isChecked
                            ? 'bg-violet-600 border-violet-600 text-white'
                            : 'border-ink-200 bg-white'
                        }`}
                      >
                        {isChecked && <Check size={12} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-ink-50">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-ink-100 px-4 py-2 text-xs font-medium text-ink-600 hover:bg-ink-50"
              >
                Cancel
              </button>
              <Button
                variant="accent"
                type="submit"
                disabled={isCreatingGroup || selectedUserIds.length < 2 || !groupTitle.trim()}
                className="text-xs"
              >
                {isCreatingGroup ? 'Creating...' : 'Create Group'}
              </Button>
            </div>
          </form>
        )}

        {/* Tab 3: Team Channel */}
        {tab === 'team' && (
          <div className="space-y-3">
            <p className="text-xs text-ink-500">
              Connect directly with members of your active project teams.
            </p>
            <div className="max-h-64 overflow-y-auto divide-y divide-ink-50 rounded-xl border border-ink-100 bg-white">
              {isTeamsLoading ? (
                <p className="p-4 text-center text-xs text-ink-400">Loading your teams...</p>
              ) : teams.length === 0 ? (
                <div className="p-6 text-center text-xs text-ink-400 space-y-1">
                  <p className="font-semibold text-ink-700">No active project teams found</p>
                  <p>You can create or join project teams in the Teams module.</p>
                </div>
              ) : (
                teams.map((t) => (
                  <div
                    key={t._id}
                    className="flex items-center justify-between p-3 hover:bg-violet-50/70 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-700 font-bold">
                        <Briefcase size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink-900 truncate">{t.name}</p>
                        <p className="text-[10px] text-ink-500 truncate">
                          {t.members?.length || 1} members · {t.description || 'Project Collaboration'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isCreatingTeam}
                      onClick={() => handleOpenTeamChat(t._id)}
                      className="shrink-0 rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-violet-700 disabled:opacity-50 transition"
                    >
                      {isCreatingTeam ? 'Opening...' : 'Open Chat'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}