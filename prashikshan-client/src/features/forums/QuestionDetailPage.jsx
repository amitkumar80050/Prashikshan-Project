import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Check,
  MessageSquare,
  Eye,
  Pin,
  Lock,
  Flag,
  Share2,
  Send,
  User,
  ShieldAlert,
  AlertCircle,
} from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useGetForumQuestionQuery,
  useCreateForumAnswerMutation,
  useVoteForumQuestionMutation,
  useVoteForumAnswerMutation,
  useAcceptForumAnswerMutation,
  useDeleteForumQuestionMutation,
} from './forumApi';
import VoteButton from './components/VoteButton';
import CommentThread from './components/CommentThread';
import ModerationPanel from './components/ModerationPanel';
import Button from '../../components/Button';

export default function QuestionDetailPage() {
  const { id, threadId } = useParams();
  const questionId = id || threadId;
  const navigate = useNavigate();

  const currentUser = useSelector((state) => state.auth?.user);
  const isModerator =
    currentUser && ['super_admin', 'college_admin', 'moderator'].includes(currentUser.role);

  // Queries & Mutations
  const { data: question, isLoading, isError } = useGetForumQuestionQuery(questionId);
  const [createAnswer, { isLoading: isAnswering }] = useCreateForumAnswerMutation();
  const [voteQuestion, { isLoading: isVotingQ }] = useVoteForumQuestionMutation();
  const [voteAnswer, { isLoading: isVotingA }] = useVoteForumAnswerMutation();
  const [acceptAnswer, { isLoading: isAccepting }] = useAcceptForumAnswerMutation();
  const [deleteQuestion, { isLoading: isDeletingQ }] = useDeleteForumQuestionMutation();

  // Local state
  const [answerText, setAnswerText] = useState('');
  const [reportModal, setReportModal] = useState({ open: false, targetType: 'question', targetId: null });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-4">
        <div className="h-8 w-48 bg-paper/60 animate-pulse rounded-lg" />
        <div className="h-40 bg-paper/60 animate-pulse rounded-2xl border border-ink-100" />
      </div>
    );
  }

  if (isError || !question) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle size={28} />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Question Not Found</h2>
        <p className="text-sm text-ink-500">
          This question might have been deleted, closed, or moved by community moderators.
        </p>
        <Link to="/forums">
          <Button variant="outline" size="sm">
            <ArrowLeft size={16} /> Back to Discussions
          </Button>
        </Link>
      </div>
    );
  }

  const isAuthor =
    currentUser &&
    String(currentUser._id || currentUser.id) === String(question.author?._id || question.author);

  const authorName =
    [question.author?.firstName, question.author?.lastName].filter(Boolean).join(' ') || 'Anonymous';

  const handleVoteQuestion = async (value) => {
    try {
      await voteQuestion({ id: questionId, value }).unwrap();
    } catch (err) {
      console.error('Failed to vote on question:', err);
    }
  };

  const handleVoteAnswer = async (answerId, value) => {
    try {
      await voteAnswer({ id: answerId, value, questionId }).unwrap();
    } catch (err) {
      console.error('Failed to vote on answer:', err);
    }
  };

  const handleAcceptAnswer = async (answerId) => {
    try {
      await acceptAnswer({ id: answerId, questionId }).unwrap();
    } catch (err) {
      console.error('Failed to accept answer:', err);
    }
  };

  const handlePostAnswer = async (e) => {
    e.preventDefault();
    if (!answerText.trim() || isAnswering) return;

    try {
      await createAnswer({ questionId, content: answerText.trim() }).unwrap();
      setAnswerText('');
    } catch (err) {
      console.error('Failed to post answer:', err);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await deleteQuestion(questionId).unwrap();
      navigate('/forums');
    } catch (err) {
      console.error('Failed to delete question:', err);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex items-center justify-between">
        <Link
          to="/forums"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors"
        >
          <ArrowLeft size={15} /> All Discussions
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-paper px-2.5 py-1 text-xs font-medium text-ink-600 shadow-sm hover:bg-ink-50"
          >
            <Share2 size={13} /> Share
          </button>
          <button
            type="button"
            onClick={() => setReportModal({ open: true, targetType: 'question', targetId: questionId })}
            className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-paper px-2.5 py-1 text-xs font-medium text-ink-600 shadow-sm hover:text-rose-600"
          >
            <Flag size={13} /> Report
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-2xl border border-ink-200/90 bg-paper p-6 shadow-sm space-y-5">
        {/* Status & Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {question.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300">
              <Pin size={12} className="fill-amber-600" /> Pinned Question
            </span>
          )}
          {question.isClosed && (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-300">
              <Lock size={12} /> Closed Discussion
            </span>
          )}
          {question.acceptedAnswer && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 size={12} /> Solved
            </span>
          )}
          <span className="rounded-md bg-ink-100 px-2.5 py-0.5 text-xs font-medium capitalize text-ink-700 dark:bg-ink-800 dark:text-ink-300">
            {question.category?.replace('_', ' ')}
          </span>
        </div>

        {/* Title */}
        <h1 className="font-display text-xl sm:text-2xl font-bold text-ink-900 leading-snug">
          {question.title}
        </h1>

        {/* Author & Metrics Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-4 text-xs text-ink-500">
          <div className="flex items-center gap-2.5">
            {question.author?.profile?.avatar ? (
              <img
                src={question.author.profile.avatar}
                alt={authorName}
                className="h-8 w-8 rounded-full object-cover border border-ink-200"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-100 text-accent-700 font-bold text-xs">
                <User size={14} />
              </div>
            )}
            <div>
              <p className="font-semibold text-ink-900 dark:text-ink-100">{authorName}</p>
              <p className="text-[11px] text-ink-400 capitalize">
                {question.author?.role?.replace('_', ' ')} · Asked{' '}
                {new Date(question.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1 text-ink-500">
              <Eye size={14} /> {question.viewsCount || 0} views
            </span>
            <span className="flex items-center gap-1 text-ink-500">
              <MessageSquare size={14} /> {question.answers?.length || 0} answers
            </span>
          </div>
        </div>

        {/* Body & Voting layout */}
        <div className="flex items-start gap-4 sm:gap-6 pt-1">
          <VoteButton
            votesCount={question.votesCount || 0}
            userVote={question.currentUserVote || 0}
            onVote={handleVoteQuestion}
            isLoading={isVotingQ}
            orientation="vertical"
            size="md"
          />

          <div className="flex-1 space-y-4">
            <div className="text-sm sm:text-base text-ink-800 dark:text-ink-200 leading-relaxed whitespace-pre-line font-sans">
              {question.body}
            </div>

            {/* Tags list */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              {(question.tags || []).map((t) => (
                <Link
                  key={t}
                  to={`/forums?tag=${encodeURIComponent(t)}`}
                  className="rounded-lg bg-ink-100/80 px-2.5 py-1 text-xs font-medium text-ink-700 transition hover:bg-accent-100 hover:text-accent-700 dark:bg-ink-800 dark:text-ink-300"
                >
                  #{t}
                </Link>
              ))}
            </div>

            {/* Moderator Panel Quick Bar */}
            {isModerator && (
              <div className="pt-2">
                <ModerationPanel
                  isModerator={isModerator}
                  questionState={{
                    id: question._id,
                    isPinned: question.isPinned,
                    isClosed: question.isClosed,
                  }}
                />
              </div>
            )}

            {/* Author Delete option */}
            {isAuthor && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleDeleteQuestion}
                  disabled={isDeletingQ}
                  className="text-xs text-rose-600 hover:underline"
                >
                  Delete this question
                </button>
              </div>
            )}

            {/* Question Comments */}
            <CommentThread
              targetType="question"
              targetId={question._id}
              comments={question.comments || []}
              questionId={question._id}
            />
          </div>
        </div>
      </div>

      {/* Answers Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-ink-200/80 pb-3">
          <h2 className="text-lg font-bold text-ink-900 flex items-center gap-2">
            <span>{question.answers?.length || 0} Answers</span>
            {question.acceptedAnswer && (
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                1 Accepted Solution
              </span>
            )}
          </h2>
        </div>

        {/* Answers List */}
        <div className="space-y-4">
          {(question.answers || []).map((answer) => {
            const isAccepted = Boolean(answer.isAccepted);
            const ansAuthorName =
              [answer.author?.firstName, answer.author?.lastName].filter(Boolean).join(' ') || 'User';

            return (
              <div
                key={answer._id}
                className={`rounded-2xl border p-5 shadow-sm transition ${
                  isAccepted
                    ? 'border-emerald-400 bg-emerald-50/20 shadow-emerald-500/5'
                    : 'border-ink-200/80 bg-paper'
                }`}
              >
                {/* Accepted solution header */}
                {isAccepted && (
                  <div className="mb-4 flex items-center gap-1.5 rounded-lg bg-emerald-100/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 w-fit">
                    <CheckCircle2 size={15} />
                    <span>Accepted Solution by Question Author</span>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  {/* Vote column */}
                  <div className="flex flex-col items-center gap-2">
                    <VoteButton
                      votesCount={answer.votesCount || 0}
                      userVote={answer.currentUserVote || 0}
                      onVote={(val) => handleVoteAnswer(answer._id, val)}
                      isLoading={isVotingA}
                      orientation="vertical"
                      size="sm"
                    />

                    {/* Question Author Accept Toggle Button */}
                    {(isAuthor || isModerator) && (
                      <button
                        type="button"
                        onClick={() => handleAcceptAnswer(answer._id)}
                        disabled={isAccepting}
                        title={isAccepted ? 'Click to unaccept' : 'Mark as accepted solution'}
                        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                          isAccepted
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                            : 'border-ink-200 text-ink-300 hover:border-emerald-400 hover:text-emerald-600'
                        }`}
                      >
                        <Check size={16} className={isAccepted ? 'stroke-[2.5]' : ''} />
                      </button>
                    )}
                  </div>

                  {/* Main Answer Content */}
                  <div className="flex-1 space-y-3 min-w-0">
                    <div className="text-sm text-ink-800 dark:text-ink-200 whitespace-pre-line leading-relaxed">
                      {answer.content}
                    </div>

                    {/* Footer: Author & Action bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100/80 pt-3 text-xs text-ink-500">
                      <button
                        type="button"
                        onClick={() =>
                          setReportModal({ open: true, targetType: 'answer', targetId: answer._id })
                        }
                        className="text-ink-400 hover:text-rose-600 flex items-center gap-1"
                      >
                        <Flag size={12} /> Report
                      </button>

                      <div className="flex items-center gap-2">
                        {answer.author?.profile?.avatar ? (
                          <img
                            src={answer.author.profile.avatar}
                            alt={ansAuthorName}
                            className="h-6 w-6 rounded-full object-cover border border-ink-200"
                          />
                        ) : (
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-200 text-[10px] font-bold text-ink-700">
                            <User size={12} />
                          </div>
                        )}
                        <div>
                          <span className="font-semibold text-ink-900 dark:text-ink-100">{ansAuthorName}</span>
                          <span className="text-ink-400 ml-1.5">
                            answered {new Date(answer.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Answer Comments Thread */}
                    <CommentThread
                      targetType="answer"
                      targetId={answer._id}
                      comments={answer.comments || []}
                      questionId={question._id}
                    />
                  </div>
                </div>
              </div>
            );
          })}

          {(question.answers || []).length === 0 && (
            <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-8 text-center space-y-2">
              <MessageSquare size={24} className="mx-auto text-ink-400" />
              <h3 className="font-semibold text-ink-800 text-sm">No answers submitted yet</h3>
              <p className="text-xs text-ink-500">
                Know the solution? Share your technical knowledge below to help out!
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Answer Submission Form */}
      {question.isClosed ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 text-center space-y-2 dark:border-rose-900 dark:bg-rose-950/30">
          <Lock size={24} className="mx-auto text-rose-600" />
          <h3 className="font-semibold text-rose-900 dark:text-rose-200 text-sm">
            This question has been closed
          </h3>
          <p className="text-xs text-rose-700 dark:text-rose-300">
            It is not currently accepting new answers. Community members can still vote or comment on existing solutions.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-ink-200/90 bg-paper p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-ink-900">Your Answer</h3>
          <form onSubmit={handlePostAnswer} className="space-y-3">
            <textarea
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              rows={6}
              placeholder="Write a clear, structured explanation or code sample (minimum 10 characters)..."
              required
              minLength={10}
              className="w-full rounded-xl border border-ink-200 bg-paper p-3.5 text-sm text-ink-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 font-sans"
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-ink-400">
                Supports clear code blocks and bullet points. Be constructive and concise.
              </span>
              <Button
                type="submit"
                variant="accent"
                disabled={isAnswering || answerText.trim().length < 10}
              >
                <Send size={15} /> {isAnswering ? 'Posting...' : 'Post Your Answer'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Report Modal */}
      <ModerationPanel
        targetType={reportModal.targetType}
        targetId={reportModal.targetId}
        isReportOpen={reportModal.open}
        onCloseReport={() => setReportModal({ open: false, targetType: 'question', targetId: null })}
      />
    </div>
  );
}
