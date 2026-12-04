import { useMemo, useRef, useState } from 'react';
import { Check, Plus, Search, Sparkles, X } from 'lucide-react';

const DEFAULT_CATALOG = [
  { name: 'JavaScript', category: 'Frontend' },
  { name: 'TypeScript', category: 'Frontend' },
  { name: 'React', category: 'Frontend' },
  { name: 'Next.js', category: 'Frontend' },
  { name: 'Tailwind CSS', category: 'Frontend' },
  { name: 'HTML5', category: 'Frontend' },
  { name: 'CSS3', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'Express.js', category: 'Backend' },
  { name: 'Python', category: 'Backend & AI' },
  { name: 'Django', category: 'Backend & AI' },
  { name: 'FastAPI', category: 'Backend & AI' },
  { name: 'Java', category: 'Backend' },
  { name: 'Spring Boot', category: 'Backend' },
  { name: 'C++', category: 'Core CS' },
  { name: 'Data Structures & Algorithms', category: 'Core CS' },
  { name: 'MongoDB', category: 'Database' },
  { name: 'PostgreSQL', category: 'Database' },
  { name: 'SQL', category: 'Database' },
  { name: 'Redis', category: 'Database' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Git & GitHub', category: 'DevOps' },
  { name: 'AWS', category: 'Cloud' },
  { name: 'Machine Learning', category: 'AI / ML' },
  { name: 'Deep Learning', category: 'AI / ML' },
  { name: 'Prompt Engineering', category: 'AI / ML' },
  { name: 'REST APIs', category: 'Backend' },
  { name: 'GraphQL', category: 'Backend' },
  { name: 'Figma', category: 'Design' },
  { name: 'Communication', category: 'Soft Skills' },
  { name: 'Leadership', category: 'Soft Skills' },
  { name: 'Problem Solving', category: 'Soft Skills' },
];

const LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

/**
 * Accessible autocomplete multi-select widget with instant filtering,
 * proficiency selector, keyboard navigation, and duplicate-entry blocking.
 */
export default function SkillPicker({
  selectedSkills = [],
  catalog = DEFAULT_CATALOG,
  onAdd,
  onRemove,
  isAdding = false,
}) {
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('intermediate');
  const [yearsOfExperience, setYearsOfExperience] = useState('0');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [duplicateError, setDuplicateError] = useState('');
  const inputRef = useRef(null);

  const normalizedSelected = useMemo(
    () => new Set(selectedSkills.map((s) => (s.name || '').trim().toLowerCase())),
    [selectedSkills]
  );

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog
      .filter((item) => {
        const nameLower = item.name.toLowerCase();
        if (normalizedSelected.has(nameLower)) return false;
        if (!q) return true;
        return nameLower.includes(q) || (item.category || '').toLowerCase().includes(q);
      })
      .slice(0, 8);
  }, [catalog, query, normalizedSelected]);

  const handleAddSkill = async (rawName) => {
    const trimmed = (rawName || '').trim();
    if (!trimmed) return;

    if (normalizedSelected.has(trimmed.toLowerCase())) {
      setDuplicateError(`"${trimmed}" is already in your skill inventory.`);
      return;
    }

    setDuplicateError('');
    try {
      await onAdd?.({
        name: trimmed,
        level,
        yearsOfExperience: Math.max(0, Number(yearsOfExperience) || 0),
      });
      setQuery('');
      setActiveIndex(0);
      setIsOpen(false);
    } catch (err) {
      setDuplicateError(err?.data?.message || 'Could not add skill.');
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filteredCatalog.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (isOpen && filteredCatalog[activeIndex]) {
        handleAddSkill(filteredCatalog[activeIndex].name);
      } else if (query.trim()) {
        handleAddSkill(query);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.6fr_1fr_0.7fr_auto]">
        <div className="relative">
          <label htmlFor="skill-picker-input" className="sr-only">
            Search or enter skill
          </label>
          <div className="relative flex items-center">
            <Search size={15} className="pointer-events-none absolute left-3 text-ink-400" />
            <input
              ref={inputRef}
              id="skill-picker-input"
              type="text"
              role="combobox"
              aria-expanded={isOpen}
              aria-autocomplete="list"
              aria-controls="skill-picker-listbox"
              placeholder="Search skills (e.g. React, Python, SQL)…"
              value={query}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setTimeout(() => setIsOpen(false), 150)}
              onChange={(e) => {
                setQuery(e.target.value);
                setDuplicateError('');
                setActiveIndex(0);
                setIsOpen(true);
              }}
              onKeyDown={handleKeyDown}
              className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-9 pr-3 text-sm text-ink-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
            />
          </div>

          {isOpen && (filteredCatalog.length > 0 || query.trim()) && (
            <ul
              id="skill-picker-listbox"
              role="listbox"
              className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-ink-200 bg-white p-1.5 shadow-xl dark:border-ink-700 dark:bg-ink-900"
            >
              {filteredCatalog.map((item, idx) => (
                <li key={item.name} role="option" aria-selected={idx === activeIndex}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleAddSkill(item.name);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                      idx === activeIndex
                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/50 dark:text-primary-300'
                        : 'text-ink-800 hover:bg-ink-50 dark:text-ink-200 dark:hover:bg-ink-800'
                    }`}
                  >
                    <span className="font-medium">{item.name}</span>
                    <span className="text-[11px] text-ink-400">{item.category}</span>
                  </button>
                </li>
              ))}
              {query.trim() &&
                !filteredCatalog.some((c) => c.name.toLowerCase() === query.trim().toLowerCase()) &&
                !normalizedSelected.has(query.trim().toLowerCase()) && (
                  <li>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleAddSkill(query);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-950/40"
                    >
                      <Plus size={14} /> Add custom skill &ldquo;{query.trim()}&rdquo;
                    </button>
                  </li>
                )}
            </ul>
          )}
        </div>

        <select
          aria-label="Proficiency level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        >
          {LEVELS.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="0"
          max="30"
          step="0.5"
          aria-label="Years of experience"
          placeholder="Years"
          value={yearsOfExperience}
          onChange={(e) => setYearsOfExperience(e.target.value)}
          className="rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        />

        <button
          type="button"
          disabled={isAdding || !query.trim()}
          onClick={() => handleAddSkill(query)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 disabled:opacity-50"
        >
          <Plus size={15} /> {isAdding ? 'Adding…' : 'Add'}
        </button>
      </div>

      {duplicateError && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {duplicateError}
        </p>
      )}

      {/* Quick-add suggested chips */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-400 mr-1">
          <Sparkles size={12} className="text-amber-500" /> Quick add:
        </span>
        {catalog
          .filter((item) => !normalizedSelected.has(item.name.toLowerCase()))
          .slice(0, 6)
          .map((item) => (
            <button
              key={item.name}
              type="button"
              disabled={isAdding}
              onClick={() => handleAddSkill(item.name)}
              className="inline-flex items-center gap-1 rounded-full border border-dashed border-ink-300 px-2.5 py-1 text-xs text-ink-600 transition hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-primary-950/30"
            >
              <Plus size={11} /> {item.name}
            </button>
          ))}
      </div>

      {selectedSkills.length > 0 && onRemove && (
        <div className="flex flex-wrap gap-2 pt-1">
          {selectedSkills.map((skill) => (
            <span
              key={skill._id || skill.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-ink-50 px-3 py-1 text-xs font-medium text-ink-800 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100"
            >
              <Check size={12} className="text-emerald-500" />
              <span>{skill.name}</span>
              <span className="text-[11px] capitalize text-ink-400">· {skill.level}</span>
              <button
                type="button"
                aria-label={`Remove ${skill.name}`}
                onClick={() => onRemove(skill._id)}
                className="ml-0.5 rounded-full p-0.5 text-ink-400 hover:bg-ink-200 hover:text-red-600 dark:hover:bg-ink-700"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
