import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  HelpCircle,
  Lightbulb,
  Send,
  Eye,
  Edit3,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useCreateForumQuestionMutation } from './forumApi';
import TagPicker from './components/TagPicker';
import Button from '../../components/Button';

const CATEGORIES = [
  { value: 'tech_talk', label: 'Tech Talk & Architecture', desc: 'Code patterns, libraries, system design & debugging' },
  { value: 'placements', label: 'Placements & Campus Drives', desc: 'Interview experiences, coding rounds & aptitude' },
  { value: 'internships', label: 'Internships', desc: 'Summer & winter internship applications, stipend & reviews' },
  { value: 'projects', label: 'Live Projects & Capstones', desc: 'Teaming up, tech stack selection & architecture' },
  { value: 'academics', label: 'Academics & Courses', desc: 'University curriculum, exams & resource recommendations' },
  { value: 'career', label: 'Career Guidance', desc: 'Resume reviews, transitioning roles & higher studies' },
  { value: 'general', label: 'General Community', desc: 'Campus announcements and open student discussions' },
];

export default function CreateQuestionPage() {
  const navigate = useNavigate();
  const [createQuestion, { isLoading }] = useCreateForumQuestionMutation();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('tech_talk');
  const [tags, setTags] = useState(['react', 'javascript']);
  const [isPreview, setIsPreview] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (title.trim().length < 5) {
      setErrorMsg('Title must be at least 5 characters long.');
      return;
    }
    if (body.trim().length < 15) {
      setErrorMsg('Question description must be at least 15 characters long.');
      return;
    }
    if (tags.length === 0) {
      setErrorMsg('Please select at least 1 relevant tag.');
      return;
    }

    try {
      const result = await createQuestion({
        title: title.trim(),
        body: body.trim(),
        category,
        tags,
      }).unwrap();

      navigate(`/forums/${result._id}`);
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to create question. Please check fields.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Bar */}
      <div>
        <Link
          to="/forums"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors mb-2"
        >
          <ArrowLeft size={15} /> Back to Forums
        </Link>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900">
          Ask a Question
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Be specific and provide relevant context to get accurate, constructive solutions from the community.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Column */}
        <div className="lg:col-span-2 space-y-5">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Title */}
            <div className="rounded-2xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-ink-900">
                  Question Title <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] text-ink-400 tabular-nums">
                  {title.length}/200
                </span>
              </div>
              <p className="text-xs text-ink-500">
                Summarize your problem in a single, clear sentence (e.g., &quot;How to handle race conditions in Redux Toolkit?&quot;)
              </p>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Best practices for caching JWT tokens with RTK Query..."
                required
                minLength={5}
                maxLength={200}
                className="w-full rounded-xl border border-ink-200 bg-paper p-3 text-sm text-ink-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              />
            </div>

            {/* Category */}
            <div className="rounded-2xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-2">
              <label className="text-sm font-bold text-ink-900">
                Discussion Category <span className="text-rose-500">*</span>
              </label>
              <p className="text-xs text-ink-500">
                Choose the best bucket so relevant mentors and students find your post.
              </p>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-ink-200 bg-paper p-3 text-sm text-ink-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label} — {cat.desc}
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div className="rounded-2xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-2">
              <label className="text-sm font-bold text-ink-900">
                Tags <span className="text-rose-500">*</span>
              </label>
              <p className="text-xs text-ink-500">
                Add up to 5 keywords describing the languages, tools, or topics.
              </p>
              <TagPicker selectedTags={tags} onChange={setTags} maxTags={5} />
            </div>

            {/* Body */}
            <div className="rounded-2xl border border-ink-200/90 bg-paper p-5 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-ink-900">
                  Detailed Description <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsPreview(!isPreview)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent-600 hover:text-accent-700"
                >
                  {isPreview ? <Edit3 size={13} /> : <Eye size={13} />}
                  <span>{isPreview ? 'Write' : 'Preview'}</span>
                </button>
              </div>
              <p className="text-xs text-ink-500">
                Include what you have already tried, code snippets, expected vs actual behavior, and links.
              </p>

              {isPreview ? (
                <div className="min-h-[220px] rounded-xl border border-ink-200 bg-ink-50/50 p-4 text-sm text-ink-800 whitespace-pre-line leading-relaxed dark:bg-ink-900/50 dark:text-ink-200">
                  {body || <span className="text-ink-400 italic">No description written yet.</span>}
                </div>
              ) : (
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={9}
                  placeholder="Describe your technical dilemma with reproducible examples, system constraints, or code blocks..."
                  required
                  minLength={15}
                  className="w-full rounded-xl border border-ink-200 bg-paper p-3 text-sm text-ink-900 outline-none focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 font-sans"
                />
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link to="/forums">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" variant="accent" disabled={isLoading}>
                <Send size={15} /> {isLoading ? 'Publishing...' : 'Publish Question'}
              </Button>
            </div>
          </form>
        </div>

        {/* Sidebar Tips */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm dark:border-amber-800 dark:bg-amber-950/20 space-y-3">
            <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200 text-sm">
              <Lightbulb size={18} className="text-amber-600" />
              <span>How to get fast answers</span>
            </div>
            <ul className="space-y-2 text-xs text-amber-800 dark:text-amber-300">
              <li className="flex items-start gap-1.5">
                <CheckCircle2 size={13} className="shrink-0 mt-0.5 text-amber-600" />
                <span><strong>Be clear & specific:</strong> Frame the question directly in the title.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 size={13} className="shrink-0 mt-0.5 text-amber-600" />
                <span><strong>Share what you tried:</strong> Explain why initial attempts didn't work.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <CheckCircle2 size={13} className="shrink-0 mt-0.5 text-amber-600" />
                <span><strong>Tag appropriately:</strong> Tags help trigger notifications for mentors specializing in that domain.</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-ink-200/80 bg-paper p-5 shadow-sm space-y-2 text-xs text-ink-600">
            <h4 className="font-semibold text-ink-900 text-sm">Prashikshan Reputation</h4>
            <p className="text-ink-500 leading-relaxed">
              When peers upvote your questions or answers, your community reputation increases, making you stand out to recruiting companies and alumni referrers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
