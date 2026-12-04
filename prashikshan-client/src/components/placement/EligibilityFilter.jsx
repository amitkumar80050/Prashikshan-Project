import { SlidersHorizontal, Play } from 'lucide-react';

const BRANCH_OPTIONS = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AI/ML', 'Data Science'];

export default function EligibilityFilter({ rules, onChange, onEvaluate, loading = false }) {
  const current = {
    minCgpa: rules?.minCgpa ?? 6.0,
    maxBacklogs: rules?.maxBacklogs ?? 0,
    graduationBatch: rules?.graduationBatch ?? '',
    placementPolicy: rules?.placementPolicy || 'single_offer',
    allowedBranches: rules?.allowedBranches || [],
  };

  const toggleBranch = (branch) => {
    const exists = current.allowedBranches.includes(branch);
    const next = exists
      ? current.allowedBranches.filter((b) => b !== branch)
      : [...current.allowedBranches, branch];
    onChange({ ...current, allowedBranches: next });
  };

  return (
    <div className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 pb-4 dark:border-ink-800">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={18} className="text-primary-600" />
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            Deterministic Eligibility Rule Builder
          </h3>
        </div>
        {onEvaluate && (
          <button
            type="button"
            disabled={loading}
            onClick={() => onEvaluate(current)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-700 disabled:opacity-60"
          >
            <Play size={14} /> {loading ? 'Evaluating...' : 'Evaluate Cohort'}
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Minimum CGPA</span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            value={current.minCgpa}
            onChange={(e) => onChange({ ...current, minCgpa: Number(e.target.value) })}
            className="mt-1.5 w-full rounded-xl border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm text-ink-900 focus:border-primary-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Max Active Backlogs</span>
          <input
            type="number"
            min="0"
            max="10"
            value={current.maxBacklogs}
            onChange={(e) => onChange({ ...current, maxBacklogs: Number(e.target.value) })}
            className="mt-1.5 w-full rounded-xl border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm text-ink-900 focus:border-primary-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Graduation Batch (Optional)</span>
          <input
            type="number"
            placeholder="e.g. 2027"
            value={current.graduationBatch}
            onChange={(e) => onChange({ ...current, graduationBatch: e.target.value ? Number(e.target.value) : '' })}
            className="mt-1.5 w-full rounded-xl border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm text-ink-900 focus:border-primary-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Placement Policy</span>
          <select
            value={current.placementPolicy}
            onChange={(e) => onChange({ ...current, placementPolicy: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-ink-200 bg-ink-50/50 px-3 py-2 text-sm text-ink-900 focus:border-primary-500 focus:outline-none dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          >
            <option value="single_offer">Single Offer Policy</option>
            <option value="dream_tier">Dream Tier Upgrade</option>
            <option value="open">Open (Multiple Offers)</option>
          </select>
        </label>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-ink-600 dark:text-ink-300">
          Allowed Branches {current.allowedBranches.length === 0 ? '(All Branches Allowed)' : `(${current.allowedBranches.length} selected)`}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {BRANCH_OPTIONS.map((branch) => {
            const active = current.allowedBranches.includes(branch);
            return (
              <button
                key={branch}
                type="button"
                onClick={() => toggleBranch(branch)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-primary-600 text-white'
                    : 'border border-ink-200 bg-ink-50 text-ink-600 hover:border-primary-300 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
                }`}
              >
                {branch}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
