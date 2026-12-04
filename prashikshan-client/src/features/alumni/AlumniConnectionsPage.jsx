import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Users,
  UserCheck,
  UserPlus,
  Clock,
  Check,
  X,
  MessageSquare,
  ChevronLeft,
  Building2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import Button from '../../components/Button';
import {
  useGetMyConnectionsQuery,
  useRespondConnectionRequestMutation,
  useRemoveConnectionMutation,
} from './alumniApi';

export default function AlumniConnectionsPage() {
  const { user } = useSelector((state) => state.auth);

  const { data: connectionsData, isLoading, refetch } = useGetMyConnectionsQuery('all');
  const [respondRequest, { isLoading: isResponding }] = useRespondConnectionRequestMutation();
  const [removeConnection, { isLoading: isRemoving }] = useRemoveConnectionMutation();

  const [activeTab, setActiveTab] = useState('accepted'); // 'accepted' | 'received' | 'sent'

  const allConnections = connectionsData?.data || [];

  // Filter connections into categories
  const acceptedConnections = allConnections.filter((c) => c.status === 'accepted');

  const pendingReceived = allConnections.filter(
    (c) => c.status === 'pending' && c.recipient?._id === user?._id
  );

  const pendingSent = allConnections.filter(
    (c) => c.status === 'pending' && c.requester?._id === user?._id
  );

  const handleRespond = async (id, action) => {
    try {
      await respondRequest({ id, action }).unwrap();
      refetch();
    } catch (err) {
      alert(err.data?.message || 'Failed to update connection');
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to remove this connection?')) return;
    try {
      await removeConnection(id).unwrap();
      refetch();
    } catch (err) {
      alert(err.data?.message || 'Failed to remove connection');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Alumni Network
        </Link>
      </div>

      {/* Header */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-600 text-white shadow-md">
              <Users size={22} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
                My Alumni & Learner Network
              </h1>
              <p className="mt-1 text-xs text-ink-500">
                Manage your 1-on-1 connections, pending invitations, and messaging relationships.
              </p>
            </div>
          </div>

          <Link to="/alumni">
            <Button variant="accent" size="sm" className="text-xs flex items-center gap-1.5">
              <UserPlus size={14} /> Find More Connections
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-ink-200 dark:border-ink-800">
        <div className="flex gap-8">
          {[
            { id: 'accepted', label: `Connected (${acceptedConnections.length})` },
            { id: 'received', label: `Pending Requests (${pendingReceived.length})` },
            { id: 'sent', label: `Sent Requests (${pendingSent.length})` },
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

      {/* TAB 1: ACCEPTED CONNECTIONS */}
      {activeTab === 'accepted' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800"
                />
              ))}
            </div>
          ) : acceptedConnections.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <Users size={44} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No Connections Yet
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Explore the alumni directory and send requests to mentors and peers.
              </p>
              <Link to="/alumni" className="mt-4 inline-block">
                <Button variant="accent" size="sm" className="text-xs">
                  Browse Alumni Directory
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {acceptedConnections.map((conn) => {
                const otherUser =
                  conn.requester?._id === user?._id ? conn.recipient : conn.requester;
                const fullName = `${otherUser?.firstName || 'User'} ${otherUser?.lastName || ''}`.trim();
                const avatar = otherUser?.profile?.avatar;

                return (
                  <div
                    key={conn._id}
                    className="flex items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={fullName}
                          className="h-12 w-12 rounded-2xl object-cover shadow-sm shrink-0"
                        />
                      ) : (
                        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-accent-600 to-indigo-600 font-display text-base font-bold text-white shadow-sm shrink-0">
                          {otherUser?.firstName?.[0] || 'U'}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white truncate">
                          {fullName}
                        </h4>
                        <p className="text-[11px] text-accent-600 dark:text-accent-400 font-semibold truncate capitalize">
                          {otherUser?.role?.replace('_', ' ')}
                        </p>
                        <p className="text-[10px] text-ink-400">
                          Connected {new Date(conn.connectedAt || conn.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link to="/chat">
                        <Button variant="ghost" size="sm" className="text-xs p-2" title="Send Message">
                          <MessageSquare size={15} />
                        </Button>
                      </Link>
                      <button
                        onClick={() => handleRemove(conn._id)}
                        className="text-[11px] text-ink-400 hover:text-red-600 transition px-2 py-1"
                        title="Remove Connection"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RECEIVED REQUESTS */}
      {activeTab === 'received' && (
        <div className="space-y-4">
          {pendingReceived.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <UserCheck size={40} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No Pending Invitations
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                You're all caught up! New requests from learners will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingReceived.map((req) => {
                const requester = req.requester || {};
                const fullName = `${requester.firstName || 'User'} ${requester.lastName || ''}`.trim();
                const avatar = requester.profile?.avatar;

                return (
                  <div
                    key={req._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800"
                  >
                    <div className="flex items-start gap-4">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={fullName}
                          className="h-12 w-12 rounded-2xl object-cover shrink-0 shadow-sm"
                        />
                      ) : (
                        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-600 font-display text-sm font-bold text-white shrink-0 shadow-sm">
                          {requester.firstName?.[0] || 'U'}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-display text-base font-bold text-ink-900 dark:text-white">
                            {fullName}
                          </h4>
                          <span className="rounded-full bg-ink-100 px-2 py-0.5 text-[10px] font-bold text-ink-700 capitalize dark:bg-ink-800 dark:text-ink-300">
                            {requester.role?.replace('_', ' ')}
                          </span>
                        </div>

                        {req.message && (
                          <p className="text-xs text-ink-600 dark:text-ink-300 italic bg-ink-50 dark:bg-ink-900/40 p-2.5 rounded-xl border border-ink-100 dark:border-ink-800">
                            "{req.message}"
                          </p>
                        )}
                        <span className="text-[10px] text-ink-400 block">
                          Sent {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRespond(req._id, 'reject')}
                        className="text-xs text-ink-500 hover:text-red-600"
                      >
                        Decline
                      </Button>
                      <Button
                        variant="accent"
                        size="sm"
                        onClick={() => handleRespond(req._id, 'accept')}
                        className="text-xs flex items-center gap-1.5"
                      >
                        <Check size={14} /> Accept Request
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SENT REQUESTS */}
      {activeTab === 'sent' && (
        <div className="space-y-4">
          {pendingSent.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <Clock size={40} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No Outgoing Requests Pending
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                You have no unanswered connection requests.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {pendingSent.map((req) => {
                const recipient = req.recipient || {};
                const fullName = `${recipient.firstName || 'Alum'} ${recipient.lastName || ''}`.trim();
                const avatar = recipient.profile?.avatar;

                return (
                  <div
                    key={req._id}
                    className="flex items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={fullName}
                          className="h-11 w-11 rounded-2xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-600 text-white font-bold shrink-0">
                          {recipient.firstName?.[0] || 'A'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white truncate">
                          {fullName}
                        </h4>
                        <p className="text-[11px] text-ink-400 flex items-center gap-1">
                          <Clock size={11} /> Request Awaiting Response
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(req._id)}
                      className="text-xs text-ink-400 hover:text-red-600"
                    >
                      Withdraw
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
