import React, { useState } from 'react';
import { Tag as TagIcon, X, Plus } from 'lucide-react';

const POPULAR_SUGGESTIONS = [
  'react',
  'system-design',
  'internships',
  'placements',
  'jwt',
  'ai',
  'python',
  'node.js',
  'dsa',
  'web-dev',
  'career',
  'architecture',
];

export default function TagPicker({ selectedTags = [], onChange, maxTags = 5 }) {
  const [inputVal, setInputVal] = useState('');

  const addTag = (tag) => {
    const clean = tag.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    if (!clean) return;
    if (selectedTags.includes(clean)) return;
    if (selectedTags.length >= maxTags) return;
    onChange([...selectedTags, clean]);
    setInputVal('');
  };

  const removeTag = (tagToRemove) => {
    onChange(selectedTags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === 'Backspace' && !inputVal && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink-200 bg-paper p-2.5 shadow-sm focus-within:border-accent-500 focus-within:ring-2 focus-within:ring-accent-500/20">
        <TagIcon size={16} className="text-ink-400 ml-1" />

        {selectedTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-md bg-accent-50 px-2.5 py-1 text-xs font-medium text-accent-700 dark:bg-accent-950/40 dark:text-accent-300"
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-0.5 rounded-full hover:bg-accent-200/50 p-0.5 text-accent-600 dark:text-accent-400"
            >
              <X size={12} />
            </button>
          </span>
        ))}

        {selectedTags.length < maxTags && (
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (inputVal) addTag(inputVal);
            }}
            placeholder={selectedTags.length === 0 ? 'Add up to 5 tags (press Enter)...' : 'Add tag...'}
            className="flex-1 min-w-[120px] bg-transparent text-sm text-ink-900 outline-none placeholder:text-ink-400"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className="text-xs text-ink-500">Popular:</span>
        {POPULAR_SUGGESTIONS.filter((s) => !selectedTags.includes(s)).slice(0, 8).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => addTag(s)}
            disabled={selectedTags.length >= maxTags}
            className="inline-flex items-center gap-0.5 rounded-full border border-ink-200 bg-ink-50/50 px-2 py-0.5 text-xs text-ink-600 transition hover:border-accent-400 hover:bg-accent-50 hover:text-accent-700 disabled:opacity-40"
          >
            <Plus size={10} />
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
