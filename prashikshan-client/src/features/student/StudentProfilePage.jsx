import { useState } from 'react';
import { Award, BriefcaseBusiness, Code2, FileText, FolderKanban, GraduationCap, Target, Trophy, UserRound } from 'lucide-react';
import { useGetMyStudentProfileQuery } from './studentApi';
import { SkeletonText } from '../../components/ui/Skeleton';
import BasicInfoSection from './profile/BasicInfoSection';
import EducationSection from './profile/EducationSection';
import SkillsSection from './profile/SkillsSection';
import ExperienceSection from './profile/ExperienceSection';
import CertificationsSection from './profile/CertificationsSection';
import CareerGoalSection from './profile/CareerGoalSection';
import AchievementsSection from './profile/AchievementsSection';
import ResumeSection from './profile/ResumeSection';
import PortfolioSection from './profile/PortfolioSection';

const TABS = [
  { id: 'basic', label: 'Basic Info', icon: UserRound },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'experience', label: 'Experience', icon: BriefcaseBusiness },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'career-goal', label: 'Career goal', icon: Target },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'portfolio', label: 'Projects & portfolio', icon: FolderKanban },
];

export default function StudentProfilePage() {
  const { data, isLoading, isError, refetch } = useGetMyStudentProfileQuery();
  const [tab, setTab] = useState('basic');

  if (isLoading) return <SkeletonText lines={10} />;
  if (isError) return <div role="alert" className="rounded-card border border-red-200 p-4 text-sm text-red-600">Could not load your student profile. <button type="button" onClick={refetch} className="font-medium underline">Retry</button></div>;
  const student = data?.data;

  const completion = student?.profileCompletion ?? 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-indigo-50/70 p-5 shadow-card dark:border-ink-800 dark:from-ink-900 dark:to-indigo-950/30 sm:p-6">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div><p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-accent-600">Student workspace</p><h1 className="font-display text-xl font-semibold text-ink-900 dark:text-white sm:text-2xl">My Profile</h1><p className="mt-1 text-sm text-ink-500">Build a complete profile to stand out to mentors and employers.</p></div>
          <span className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink-700 shadow-sm dark:bg-ink-800 dark:text-ink-100">{completion}% complete</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-teal-400 transition-all duration-700" style={{ width: `${completion}%` }} />
        </div>
      </div>

      <div role="tablist" aria-label="Student profile sections" className="flex gap-2 overflow-x-auto rounded-xl border border-ink-100 bg-white p-2 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-accent-400 ${
              tab === t.id ? 'bg-ink-900 font-semibold text-white shadow-sm dark:bg-white dark:text-ink-900' : 'text-ink-500 hover:bg-ink-50 hover:text-ink-900 dark:text-ink-400 dark:hover:bg-ink-800 dark:hover:text-white'
            }`}
          >
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="animate-in fade-in duration-200 rounded-2xl border border-ink-100 bg-white p-4 shadow-sm dark:border-ink-800 dark:bg-ink-900 sm:p-6">
      {tab === 'basic' && <BasicInfoSection student={student} />}
      {tab === 'education' && <EducationSection education={student?.education || []} />}
      {tab === 'skills' && <SkillsSection skills={student?.skills || []} />}
      {tab === 'experience' && <ExperienceSection experience={student?.experience || []} />}
      {tab === 'certifications' && <CertificationsSection certifications={student?.certifications || []} />}
      {tab === 'achievements' && <AchievementsSection achievements={student?.achievements || []} />}
      {tab === 'career-goal' && <CareerGoalSection careerGoal={student?.careerGoal} />}
      {tab === 'resume' && <ResumeSection resume={student?.resume} />}
      {tab === 'portfolio' && <PortfolioSection portfolio={student?.portfolio} />}
      </div>
    </div>
  );
}
