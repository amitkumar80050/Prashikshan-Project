import { Check, Layout } from 'lucide-react';

export const RESUME_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Dual-Accent',
    desc: 'Clean header accent bar with ATS-friendly single-flow hierarchy',
    previewAccent: 'bg-indigo-600',
  },
  {
    id: 'classic',
    name: 'Executive Classic',
    desc: 'Timeless serif-inspired corporate layout favored by recruiters',
    previewAccent: 'bg-slate-800',
  },
  {
    id: 'technical',
    name: 'Technical & Engineering',
    desc: 'Highlights tech stacks, repositories, and engineering impact',
    previewAccent: 'bg-teal-600',
  },
  {
    id: 'minimalist',
    name: 'Clean Minimalist',
    desc: 'Distraction-free typography with generous whitespace',
    previewAccent: 'bg-neutral-500',
  },
];

export default function TemplatePicker({ value = 'modern', onChange }) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {RESUME_TEMPLATES.map((tpl) => {
        const active = value === tpl.id;
        return (
          <button
            key={tpl.id}
            type="button"
            onClick={() => onChange?.(tpl.id)}
            className={`group relative flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
              active
                ? 'border-primary-600 bg-primary-50/60 ring-2 ring-primary-500/20 dark:border-primary-500 dark:bg-primary-950/30'
                : 'border-ink-200 bg-white hover:border-ink-300 dark:border-ink-700 dark:bg-ink-900'
            }`}
          >
            <div className="mb-2 flex w-full items-center justify-between">
              <span className={`inline-flex h-6 w-10 items-center justify-center rounded ${tpl.previewAccent} text-white`}>
                <Layout size={13} />
              </span>
              {active && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-white">
                  <Check size={12} />
                </span>
              )}
            </div>
            <span className="text-xs font-semibold text-ink-900 dark:text-white">{tpl.name}</span>
            <span className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400 line-clamp-2">{tpl.desc}</span>
          </button>
        );
      })}
    </div>
  );
}
