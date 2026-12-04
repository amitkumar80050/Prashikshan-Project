import React, { useState } from 'react';
import { Calendar, X, RotateCcw } from 'lucide-react';

const PRESETS = [
  { label: 'All Time', days: null },
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
  { label: 'Last 90 Days', days: 90 },
  { label: 'This Year', ytd: true },
];

export default function DateRangePicker({ from = '', to = '', onChange, className = '' }) {
  const [activePreset, setActivePreset] = useState(
    !from && !to ? 'All Time' : 'Custom'
  );

  const handlePresetSelect = (preset) => {
    setActivePreset(preset.label);

    if (preset.days === null) {
      onChange({ from: '', to: '' });
      return;
    }

    const now = new Date();
    const toIso = now.toISOString().split('T')[0];

    if (preset.ytd) {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      onChange({ from: startOfYear.toISOString().split('T')[0], to: toIso });
    } else {
      const past = new Date();
      past.setDate(past.getDate() - preset.days);
      onChange({ from: past.toISOString().split('T')[0], to: toIso });
    }
  };

  const handleCustomFrom = (val) => {
    setActivePreset('Custom');
    onChange({ from: val, to });
  };

  const handleCustomTo = (val) => {
    setActivePreset('Custom');
    onChange({ from, to: val });
  };

  const handleReset = () => {
    setActivePreset('All Time');
    onChange({ from: '', to: '' });
  };

  const hasRange = Boolean(from || to);

  return (
    <div
      className={`flex flex-wrap items-center gap-2.5 rounded-2xl border border-ink-100 bg-white p-2.5 shadow-xs dark:border-ink-800 dark:bg-ink-900 ${className}`}
    >
      <div className="flex items-center gap-1.5 text-ink-400 dark:text-ink-500 text-xs px-2">
        <Calendar size={14} className="text-primary-500" />
        <span className="font-semibold text-ink-700 dark:text-ink-300">Period:</span>
      </div>

      {/* Preset Pills */}
      <div className="flex flex-wrap items-center gap-1">
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handlePresetSelect(preset)}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              activePreset === preset.label
                ? 'bg-primary-50 text-primary-700 dark:bg-primary-950/70 dark:text-primary-300 font-semibold'
                : 'text-ink-600 hover:bg-ink-50 dark:text-ink-400 dark:hover:bg-ink-800'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom Date Inputs */}
      <div className="flex items-center gap-1.5 border-l border-ink-100 pl-2.5 dark:border-ink-800 text-xs">
        <input
          type="date"
          value={from}
          onChange={(e) => handleCustomFrom(e.target.value)}
          className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs text-ink-800 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
          title="From Date"
        />
        <span className="text-ink-300 dark:text-ink-600">&ndash;</span>
        <input
          type="date"
          value={to}
          onChange={(e) => handleCustomTo(e.target.value)}
          className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs text-ink-800 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100"
          title="To Date"
        />

        {hasRange && (
          <button
            type="button"
            onClick={handleReset}
            title="Reset to All Time"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-400 hover:bg-ink-100 hover:text-ink-700 dark:hover:bg-ink-800 dark:hover:text-ink-200 transition"
          >
            <RotateCcw size={12} />
          </button>
        )}
      </div>
    </div>
  );
}
