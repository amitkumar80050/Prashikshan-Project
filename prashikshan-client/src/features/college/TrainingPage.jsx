import { useState } from 'react';
import { BookOpen, CalendarCheck2, Sparkles } from 'lucide-react';

const sampleTraining = [
  { _id: '1', title: 'Data Structures Bootcamp', cohort: '2026-A', startDate: '2026-11-10', attendees: 38, status: 'Live' },
  { _id: '2', title: 'Communication & Interview Skills', cohort: '2026-B', startDate: '2026-11-24', attendees: 52, status: 'Scheduled' },
  { _id: '3', title: 'Resume & Career Readiness', cohort: '2026-C', startDate: '2026-12-02', attendees: 46, status: 'Draft' },
];

export default function TrainingPage() {
  const [items] = useState(sampleTraining);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Institution operations</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink-900 dark:text-white">Training</h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-1.5 text-xs font-medium text-teal-700 dark:bg-teal-900/30 dark:text-teal-200">
          <BookOpen size={14} /> {items.length} programs
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Active</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900 dark:text-white">2</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Scheduled</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900 dark:text-white">1</p>
        </div>
        <div className="rounded-card border border-ink-100 bg-white p-4 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs uppercase tracking-[0.2em] text-ink-400">Attendees</p>
          <p className="mt-2 text-3xl font-semibold text-ink-900 dark:text-white">136</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-card border border-ink-100 bg-white shadow-card dark:border-ink-800 dark:bg-ink-900">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-ink-50 text-xs uppercase tracking-[0.12em] text-ink-400 dark:bg-ink-800 dark:text-ink-500">
              <tr>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Cohort</th>
                <th className="px-4 py-3">Start date</th>
                <th className="px-4 py-3">Attendees</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 dark:divide-ink-800">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-ink-50/60 dark:hover:bg-ink-800/60">
                  <td className="px-4 py-3 font-medium text-ink-900 dark:text-white">{item.title}</td>
                  <td className="px-4 py-3 text-ink-500">{item.cohort}</td>
                  <td className="px-4 py-3 text-ink-500">{new Date(item.startDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-ink-500">{item.attendees}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-amber-100 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
