import { useState } from 'react';
import { useGetMyStudentProfileQuery } from './studentApi';
import { SkeletonText } from '../../components/ui/Skeleton';
import BasicInfoSection from './profile/BasicInfoSection';
import EducationSection from './profile/EducationSection';
import SkillsSection from './profile/SkillsSection';
import AchievementsSection from './profile/AchievementsSection';
import ResumeSection from './profile/ResumeSection';
import PortfolioSection from './profile/PortfolioSection';

const TABS = [
  { id: 'basic', label: 'Basic Info' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'resume', label: 'Resume' },
  { id: 'portfolio', label: 'Portfolio' },
];

export default function StudentProfilePage() {
  const { data, isLoading } = useGetMyStudentProfileQuery();
  const [tab, setTab] = useState('basic');

  if (isLoading) return <SkeletonText lines={10} />;
  const student = data?.data;

  const completion = student?.profileCompletion ?? 0;

  return (
    <div>
      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between">
          <h1 className="text-lg font-semibold">My Profile</h1>
          <span className="text-sm text-ink-500">{completion}% complete</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
          <div className="h-full bg-accent-600 transition-all" style={{ width: `${completion}%` }} />
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1 border-b border-ink-100 dark:border-ink-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`border-b-2 px-3 py-2 text-sm ${
              tab === t.id ? 'border-ink-900 font-medium dark:border-white' : 'border-transparent text-ink-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'basic' && <BasicInfoSection student={student} />}
      {tab === 'education' && <EducationSection education={student?.education || []} />}
      {tab === 'skills' && <SkillsSection skills={student?.skills || []} />}
      {tab === 'achievements' && <AchievementsSection achievements={student?.achievements || []} />}
      {tab === 'resume' && <ResumeSection resume={student?.resume} />}
      {tab === 'portfolio' && <PortfolioSection portfolio={student?.portfolio} />}
    </div>
  );
}