import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Award,
  Sparkles,
  Heart,
  Search,
  PlusCircle,
  ChevronLeft,
  Clock,
  BookOpen,
  Share2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import {
  useGetAlumniStoriesQuery,
  useCreateAlumniStoryMutation,
  useToggleStoryLikeMutation,
} from './alumniApi';

export default function AlumniStoriesPage() {
  const { user } = useSelector((state) => state.auth);

  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [readingStory, setReadingStory] = useState(null);

  const { data: storiesData, isLoading, refetch } = useGetAlumniStoriesQuery({
    search: search || undefined,
    tag: selectedTag || undefined,
  });

  const [createStory, { isLoading: isCreating }] = useCreateAlumniStoryMutation();
  const [toggleLike] = useToggleStoryLikeMutation();

  const [storyForm, setStoryForm] = useState({
    title: '',
    summary: '',
    content: '',
    coverImage: '',
    tagsString: 'Career Growth, Interview Tips, System Design',
  });

  const [feedback, setFeedback] = useState(null);

  const stories = storiesData?.stories || [];

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    try {
      await createStory({
        ...storyForm,
        tags: storyForm.tagsString
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }).unwrap();

      setFeedback({
        type: 'success',
        text: 'Your success story has been published!',
      });

      setTimeout(() => {
        setCreateModalOpen(false);
        setFeedback(null);
        refetch();
      }, 1200);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.data?.message || 'Failed to publish story.',
      });
    }
  };

  const handleLike = async (e, storyId) => {
    e.stopPropagation();
    try {
      await toggleLike(storyId).unwrap();
    } catch (err) {
      console.error('Like failed', err);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-16">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Alumni Network
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900/60 p-6 text-white shadow-card dark:border-amber-900/40 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
                <Award size={13} /> Alumni Hall of Stories
              </span>
            </div>

            <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
              Career Journeys & Field Advice
            </h1>
            <p className="text-xs text-ink-300 leading-relaxed">
              Read how seniors navigated placements, cracked difficult technical rounds, and grew into staff engineers and technical leaders.
            </p>
          </div>

          <Button
            variant="accent"
            size="md"
            onClick={() => setCreateModalOpen(true)}
            className="text-xs flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-amber-950 font-bold shadow-md"
          >
            <PlusCircle size={15} /> Share Your Journey
          </Button>
        </div>
      </div>

      {/* Search & Tag Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search stories by title or keywords..."
            className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 pl-10 pr-4 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['', 'Career Growth', 'Interview Tips', 'System Design', 'Tech'].map((tag) => (
            <button
              key={tag}
              onClick={() => setSelectedTag(tag)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                selectedTag === tag
                  ? 'bg-amber-500 text-amber-950 shadow-sm'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              {tag || 'All Stories'}
            </button>
          ))}
        </div>
      </div>

      {/* Stories Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800"
            />
          ))}
        </div>
      ) : stories.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
          <BookOpen size={44} className="mx-auto text-ink-300" />
          <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
            No Stories Found
          </h3>
          <p className="mt-1 text-xs text-ink-500">
            Be the first alumnus to publish insights and career learnings for learners.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {stories.map((story) => {
            const alumni = story.alumni || {};
            const profile = story.alumniProfile || {};
            const fullName = `${alumni.firstName || 'Alum'} ${alumni.lastName || ''}`.trim();
            const isLikedByMe = story.likes?.includes(user?._id);

            return (
              <div
                key={story._id}
                onClick={() => setReadingStory(story)}
                className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-ink-100 bg-paper p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg dark:border-ink-800 cursor-pointer"
              >
                <div>
                  {story.coverImage && (
                    <div className="mb-4 h-44 w-full overflow-hidden rounded-2xl">
                      <img
                        src={story.coverImage}
                        alt={story.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {story.tags?.map((tag, idx) => (
                      <span
                        key={idx}
                        className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-display text-lg font-bold text-ink-900 group-hover:text-amber-600 transition dark:text-white dark:group-hover:text-amber-400">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300 line-clamp-3">
                    {story.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-8 w-8 place-items-center rounded-xl bg-accent-100 text-xs font-bold text-accent-700 dark:bg-accent-950 dark:text-accent-300">
                      {alumni.firstName?.[0] || 'A'}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-ink-900 dark:text-white">
                        {fullName}
                      </p>
                      <p className="text-[10px] text-ink-400">
                        {profile.currentDesignation ? `${profile.currentDesignation} at ` : ''}
                        {profile.currentCompany || 'Alumnus'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleLike(e, story._id)}
                    className="flex items-center gap-1 rounded-full border border-ink-200 px-3 py-1 text-xs font-semibold text-ink-600 hover:border-red-300 hover:text-red-600 dark:border-ink-700 dark:text-ink-300 transition"
                  >
                    <Heart
                      size={13}
                      className={isLikedByMe ? 'fill-red-500 text-red-500' : ''}
                    />
                    <span>{story.likesCount || 0}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: Read Story */}
      {readingStory && (
        <Modal
          open={Boolean(readingStory)}
          onClose={() => setReadingStory(null)}
          title={readingStory.title}
        >
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            {readingStory.coverImage && (
              <img
                src={readingStory.coverImage}
                alt={readingStory.title}
                className="h-48 w-full rounded-2xl object-cover"
              />
            )}

            <div className="flex items-center justify-between text-xs text-ink-400 border-b border-ink-100 pb-2 dark:border-ink-800">
              <span>
                By {readingStory.alumni?.firstName} {readingStory.alumni?.lastName} (
                {readingStory.alumniProfile?.currentCompany || 'Alumni'})
              </span>
              <span>{new Date(readingStory.createdAt).toLocaleDateString()}</span>
            </div>

            <p className="text-xs font-semibold text-accent-600 dark:text-accent-400 italic">
              {readingStory.summary}
            </p>

            <div className="text-xs leading-relaxed text-ink-800 dark:text-ink-200 whitespace-pre-line space-y-3">
              {readingStory.content}
            </div>

            <div className="pt-3 border-t border-ink-100 dark:border-ink-800 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setReadingStory(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: Create Story */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Share Your Career Story & Insights"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {feedback && (
            <div
              className={`rounded-xl border p-3 text-xs font-medium flex items-center gap-2 ${
                feedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Story Title *
            </label>
            <input
              type="text"
              required
              value={storyForm.title}
              onChange={(e) => setStoryForm({ ...storyForm, title: e.target.value })}
              placeholder="e.g. Navigating From College to FAANG Engineer: What Worked for Me"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Short Summary / Takeaway *
            </label>
            <input
              type="text"
              required
              value={storyForm.summary}
              onChange={(e) => setStoryForm({ ...storyForm, summary: e.target.value })}
              placeholder="1-2 sentences summarizing the key lesson..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={storyForm.coverImage}
              onChange={(e) => setStoryForm({ ...storyForm, coverImage: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={storyForm.tagsString}
              onChange={(e) => setStoryForm({ ...storyForm, tagsString: e.target.value })}
              placeholder="Career Growth, System Design, Placements"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Full Content & Story *
            </label>
            <textarea
              required
              rows={6}
              value={storyForm.content}
              onChange={(e) => setStoryForm({ ...storyForm, content: e.target.value })}
              placeholder="Write your experiences, interview questions faced, study strategies, and encouraging words for juniors..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="accent" size="sm" type="submit" disabled={isCreating}>
              {isCreating ? 'Publishing...' : 'Publish Story'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
