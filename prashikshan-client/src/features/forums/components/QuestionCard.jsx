import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, CheckCircle2, Eye, Pin, Lock, User } from 'lucide-react';
import VoteButton from './VoteButton';
import { useVoteForumQuestionMutation } from '../forumApi';

const CATEGORY_STYLES = {
  tech_talk: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300',
  placements: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300',
  internships: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300',
  projects: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300',
  academics: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300',
  career: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300',
  general: 'bg-ink-100 text-ink-700 border-ink-200 dark:bg-ink-800 dark:text-ink-300',
};

function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return date.toLocaleDateString();
}

export default function QuestionCard({ question }) {
  const [voteQuestion, { isLoading: isVoting }] = useVoteForumQuestionMutation();

  const handleVote = async (value) => {
    try {
      await voteQuestion({ id: question._id, value }).unwrap();
    } catch (err) {
      console.error('Vote failed:', err);
    }
  };

  const authorName = [question.author?.firstName, question.author?.lastName].filter(Boolean).join(' ') || 'Anonymous';
  const categoryStyle = CATEGORY_STYLES[question.category] || CATEGORY_STYLES.general;
  const hasAccepted = Boolean(question.hasAcceptedAnswer || question.acceptedAnswer);

  return (
    <div className="group relative flex flex-col sm:flex-row items-start gap-4 rounded-2xl border border-ink-200/80 bg-paper p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-400 hover:shadow-md">
      {/* Vote & Metrics Column */}
      <div className="flex sm:flex-col items-center gap-3 self-stretch sm:self-auto justify-between sm:justify-start border-b sm:border-b-0 sm:border-r border-ink-100 pb-3 sm:pb-0 sm:pr-4">
        <VoteButton
          votesCount={question.votesCount || 0}
          userVote={question.currentUserVote || 0}
          onVote={handleVote}
          isLoading={isVoting}
          orientation="vertical"
          size="sm"
        />

        <div className="flex items-center sm:flex-col gap-3 sm:gap-2">
          {/* Answers Count Badge */}
          <div
            title={hasAccepted ? 'Solved with accepted answer' : `${question.answersCount || 0} answers`}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums border ${
              hasAccepted
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : (question.answersCount || 0) > 0
                ? 'border-ink-200 bg-ink-50 text-ink-700 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200'
                : 'border-transparent text-ink-400'
            }`}
          >
            {hasAccepted ? <CheckCircle2 size={13} className="text-emerald-600" /> : <MessageSquare size={13} />}
            <span>{question.answersCount || 0}</span>
          </div>

          {/* Views count */}
          <div className="flex items-center gap-1 text-[11px] text-ink-400" title={`${question.viewsCount || 0} views`}>
            <Eye size={12} />
            <span>{question.viewsCount || 0}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {question.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300">
              <Pin size={11} className="fill-amber-600" /> Pinned
            </span>
          )}
          {question.isClosed && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink-100 px-2 py-0.5 text-xs font-medium text-ink-600 border border-ink-200 dark:bg-ink-800 dark:text-ink-400">
              <Lock size={11} /> Closed
            </span>
          )}
          <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize border ${categoryStyle}`}>
            {question.category?.replace('_', ' ')}
          </span>
        </div>

        {/* Title */}
        <Link to={`/forums/${question._id}`} className="block">
          <h2 className="text-base sm:text-lg font-semibold text-ink-900 group-hover:text-accent-600 transition-colors line-clamp-2">
            {question.title}
          </h2>
        </Link>

        {/* Body preview */}
        <p className="text-xs sm:text-sm text-ink-600 line-clamp-2 leading-relaxed">
          {question.body}
        </p>

        {/* Footer: Tags & Author */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(question.tags || []).map((t) => (
              <Link
                key={t}
                to={`/forums?tag=${encodeURIComponent(t)}`}
                onClick={(e) => e.stopPropagation()}
                className="rounded-md bg-ink-100/70 px-2 py-0.5 text-[11px] font-medium text-ink-600 transition hover:bg-accent-100 hover:text-accent-700 dark:bg-ink-800 dark:text-ink-300"
              >
                #{t}
              </Link>
            ))}
          </div>

          {/* Author snippet */}
          <div className="flex items-center gap-2 text-xs text-ink-500 ml-auto">
            {question.author?.profile?.avatar ? (
              <img
                src={question.author.profile.avatar}
                alt={authorName}
                className="h-5 w-5 rounded-full object-cover border border-ink-200"
              />
            ) : (
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-200 text-[10px] font-bold text-ink-600">
                <User size={10} />
              </div>
            )}
            <span className="font-medium text-ink-800 dark:text-ink-200">{authorName}</span>
            <span>·</span>
            <span>{formatTimeAgo(question.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
