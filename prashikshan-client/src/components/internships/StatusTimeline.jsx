import { Check } from 'lucide-react';

const LIFECYCLE_STEPS = [
  { key: 'applied', label: 'Applied' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interviewing', label: 'Interview' },
  { key: 'offered', label: 'Selected / Offer' },
  { key: 'ongoing', label: 'Joined' },
  { key: 'completed', label: 'Completed & Certified' },
];

export default function StatusTimeline({ currentStatus = 'applied' }) {
  const normalized = currentStatus === 'selected' ? 'offered' : currentStatus;
  const activeIdx = LIFECYCLE_STEPS.findIndex((s) => s.key === normalized);

  return (
    <div className="overflow-x-auto py-2">
      <ol className="flex min-w-[540px] items-center justify-between gap-2">
        {LIFECYCLE_STEPS.map((step, idx) => {
          const done = activeIdx >= 0 && idx <= activeIdx;
          const isCurrent = idx === activeIdx;
          return (
            <li key={step.key} className="flex flex-1 items-center gap-2">
              <div className="flex flex-col items-center text-center">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                    done
                      ? 'bg-emerald-500 text-white'
                      : 'bg-white/20 text-white/70 border border-white/30'
                  } ${isCurrent ? 'ring-4 ring-emerald-400/30' : ''}`}
                >
                  {done ? <Check size={14} /> : idx + 1}
                </span>
                <span className="mt-1.5 text-[10px] font-medium uppercase tracking-wider text-slate-200">
                  {step.label}
                </span>
              </div>
              {idx < LIFECYCLE_STEPS.length - 1 && (
                <div
                  className={`h-0.5 flex-1 rounded ${
                    activeIdx > idx ? 'bg-emerald-400' : 'bg-white/20'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
