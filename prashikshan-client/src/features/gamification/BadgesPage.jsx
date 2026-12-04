import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, Sparkles, Filter, CheckCircle2, Lock } from 'lucide-react';
import { useGetGamificationBadgesQuery } from './gamificationApi';
import BadgeCard from './components/BadgeCard';

const CATEGORIES = [
  { id: 'all', label: 'All Badges' },
  { id: 'learning', label: 'Learning' },
  { id: 'projects', label: 'Projects' },
  { id: 'community', label: 'Community' },
  { id: 'streak', label: 'Streaks' },
  { id: 'hackathons', label: 'Hackathons' },
  { id: 'general', label: 'Milestones' },
];

export default function BadgesPage() {
  const { data: badges = [], isLoading } = useGetGamificationBadgesQuery();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unlocked' | 'locked'

  const unlockedCount = badges.filter((b) => b.isUnlocked).length;
  const unlockPercent = badges.length > 0 ? Math.round((unlockedCount / badges.length) * 100) : 0;

  const filteredBadges = badges.filter((b) => {
    if (selectedCategory !== 'all' && b.category !== selectedCategory) return false;
    if (statusFilter === 'unlocked' && !b.isUnlocked) return false;
    if (statusFilter === 'locked' && b.isUnlocked) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/gamification"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-accent-600 transition-colors mb-1"
          >
            <ArrowLeft size={15} /> Back to Gamification Hub
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 flex items-center gap-2">
            <Award size={26} className="text-amber-500" />
            <span>Badge Showcase & Credentials</span>
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-0.5">
            Collect verified achievement badges to demonstrate your proficiency and platform engagement.
          </p>
        </div>

        {/* Progress Tracker Card */}
        <div className="flex items-center gap-4 rounded-2xl border border-amber-200/90 bg-amber-50/50 p-4 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/20">
          <div>
            <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold">Your Collection</p>
            <p className="font-display text-lg font-extrabold text-amber-900 dark:text-amber-200 tabular-nums">
              {unlockedCount} of {badges.length} Unlocked
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 font-black text-white text-sm shadow">
            {unlockPercent}%
          </div>
        </div>
      </div>

      {/* Filter Strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl border border-ink-200/90 bg-paper p-3.5 shadow-sm">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none w-full sm:w-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === cat.id
                  ? 'bg-accent-600 text-white shadow-sm'
                  : 'bg-ink-50 text-ink-600 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1 self-end sm:self-auto rounded-xl bg-ink-100/70 p-1 dark:bg-ink-800 text-xs font-semibold">
          {[
            { id: 'all', label: 'All' },
            { id: 'unlocked', label: 'Unlocked' },
            { id: 'locked', label: 'Locked' },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`rounded-lg px-2.5 py-1 transition ${
                statusFilter === st.id
                  ? 'bg-paper text-accent-700 shadow-sm dark:bg-ink-900 dark:text-accent-300'
                  : 'text-ink-500 hover:text-ink-800'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Badges Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-paper/60 animate-pulse border border-ink-100" />
          ))}
        </div>
      ) : filteredBadges.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredBadges.map((badge) => (
            <BadgeCard key={badge._id} badge={badge} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-paper p-12 text-center space-y-2">
          <Award size={28} className="mx-auto text-ink-400" />
          <h3 className="font-semibold text-ink-800 text-sm">No badges found</h3>
          <p className="text-xs text-ink-500">
            No badges match your selected filter criteria. Try changing the category.
          </p>
        </div>
      )}
    </div>
  );
}
