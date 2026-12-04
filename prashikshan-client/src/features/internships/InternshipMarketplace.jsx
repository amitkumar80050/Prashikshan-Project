import { useMemo, useState } from 'react';
import { Bookmark, Briefcase } from 'lucide-react';
import {
  useListInternshipsQuery,
  useListSavedInternshipsQuery,
  useSaveInternshipMutation,
  useUnsaveInternshipMutation,
} from './internshipsApi';
import { useGetMyStudentProfileQuery } from '../student/studentApi';
import { useMatchInternshipFitMutation } from '../ai/aiApi';
import useAuth from '../../hooks/useAuth';
import FilterBar from '../../components/internships/FilterBar';
import InternshipCard from '../../components/internships/InternshipCard';
import { SkeletonText } from '../../components/ui/Skeleton';

const EMPTY_FILTERS = {
  search: '',
  workMode: '',
  location: '',
  minStipend: '',
  eligibleOnly: false,
};

export default function InternshipMarketplace() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';

  const [tab, setTab] = useState('all'); // 'all' | 'saved'
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [fitMap, setFitMap] = useState({});

  const { data, isLoading } = useListInternshipsQuery({
    search: filters.search,
    page: 1,
    limit: 30,
  });
  const { data: savedRes } = useListSavedInternshipsQuery(undefined, { skip: !isStudent });
  const { data: profileRes } = useGetMyStudentProfileQuery(undefined, { skip: !isStudent });

  const [saveInternship] = useSaveInternshipMutation();
  const [unsaveInternship] = useUnsaveInternshipMutation();
  const [matchFit] = useMatchInternshipFitMutation();

  const studentCgpa = profileRes?.data?.cgpa ?? 0;
  const savedList = savedRes?.data || [];
  const savedIds = useMemo(() => new Set(savedList.map((i) => i._id)), [savedList]);

  const rawList = tab === 'saved' ? savedList : data?.data || [];

  const filtered = useMemo(() => {
    return rawList.filter((item) => {
      const mode = (item.workMode || item.location?.mode || item.mode || '').toLowerCase();
      if (filters.workMode && mode !== filters.workMode) return false;

      const locText = `${item.location?.city || ''} ${item.location?.state || ''} ${
        typeof item.location === 'string' ? item.location : ''
      }`.toLowerCase();
      if (filters.location && !locText.includes(filters.location.toLowerCase())) return false;

      const stipendAmt = typeof item.stipend === 'object' ? item.stipend?.amount || 0 : Number(item.stipend) || 0;
      if (filters.minStipend && stipendAmt < Number(filters.minStipend)) return false;

      const minCgpa = item.eligibility?.minCgpa || 0;
      if (filters.eligibleOnly && studentCgpa < minCgpa) return false;

      return true;
    });
  }, [rawList, filters, studentCgpa]);

  const handleToggleSave = async (internshipId) => {
    if (!isStudent) return;
    if (savedIds.has(internshipId)) {
      await unsaveInternship(internshipId).unwrap().catch(() => {});
    } else {
      await saveInternship(internshipId).unwrap().catch(() => {});
    }
  };

  const handleCheckFit = async (internshipId) => {
    if (!isStudent) return;
    try {
      const res = await matchFit(internshipId).unwrap();
      if (res?.data) {
        setFitMap((prev) => ({ ...prev, [internshipId]: res.data }));
      }
    } catch {
      // Ignore if unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-indigo-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-indigo-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
            Module 13 · Opportunity Discovery
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Internship Marketplace
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Filter roles, check real-time eligibility &amp; AI fit scores, bookmark favorites, and apply in one click.
          </p>
        </div>

        {isStudent && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === 'all'
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                  : 'bg-white text-ink-600 border border-ink-200 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              <Briefcase size={14} /> All Roles ({(data?.data || []).length})
            </button>
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === 'saved'
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                  : 'bg-white text-ink-600 border border-ink-200 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300'
              }`}
            >
              <Bookmark size={14} /> Saved ({savedList.length})
            </button>
          </div>
        )}
      </div>

      <FilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
      />

      {isLoading ? (
        <SkeletonText lines={8} />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
          <Briefcase size={28} className="mx-auto text-ink-400" />
          <p className="mt-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
            {tab === 'saved' ? 'No saved internships yet' : 'No internships match your filters'}
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Try adjusting your search criteria or clearing active filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((internship) => {
            const minCgpa = internship.eligibility?.minCgpa || 0;
            const eligible = !isStudent || studentCgpa >= minCgpa;
            const normalized = {
              ...internship,
              workMode: internship.workMode || internship.location?.mode || 'onsite',
              location:
                typeof internship.location === 'object'
                  ? internship.location?.city || internship.location?.state || 'Remote'
                  : internship.location,
              durationWeeks:
                internship.durationWeeks ||
                (internship.duration?.unit === 'months'
                  ? (internship.duration?.value || 0) * 4
                  : internship.duration?.value),
            };
            return (
              <InternshipCard
                key={internship._id}
                internship={normalized}
                eligible={eligible}
                isSaved={savedIds.has(internship._id)}
                onToggleSave={isStudent ? handleToggleSave : undefined}
                onCheckFit={isStudent ? handleCheckFit : undefined}
                fitResult={fitMap[internship._id]}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
