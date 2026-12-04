import { useMemo, useState } from 'react';
import { Code2, Trash2, CheckCircle2 } from 'lucide-react';
import {
  useGetMyStudentProfileQuery,
  useAddSkillMutation,
  useUpdateSkillMutation,
  useRemoveSkillMutation,
} from './studentApi';
import SkillPicker from '../../components/student/SkillPicker';
import ProgressCard from '../../components/student/ProgressCard';
import { SkeletonText } from '../../components/ui/Skeleton';
import Toast from '../../components/ui/Toast';

const LEVEL_STYLES = {
  beginner: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  intermediate: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
  advanced: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
  expert: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
};

export default function StudentSkillsPage() {
  const { data, isLoading, isError, refetch } = useGetMyStudentProfileQuery();
  const [addSkill, { isLoading: isAdding }] = useAddSkillMutation();
  const [updateSkill] = useUpdateSkillMutation();
  const [removeSkill] = useRemoveSkillMutation();
  const [toastMsg, setToastMsg] = useState(null);
  const [levelFilter, setLevelFilter] = useState('all');

  if (isLoading) return <SkeletonText lines={8} />;
  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 p-4 text-sm text-red-600">
        Could not load skills.{' '}
        <button type="button" onClick={refetch} className="font-semibold underline">
          Retry
        </button>
      </div>
    );
  }

  const student = data?.data;
  const skills = student?.skills || [];

  const filteredSkills = useMemo(() => {
    if (levelFilter === 'all') return skills;
    return skills.filter((s) => s.level === levelFilter);
  }, [skills, levelFilter]);

  const counts = useMemo(() => {
    const map = { all: skills.length, beginner: 0, intermediate: 0, advanced: 0, expert: 0 };
    skills.forEach((s) => {
      if (map[s.level] !== undefined) map[s.level] += 1;
    });
    return map;
  }, [skills]);

  const handleAdd = async (payload) => {
    await addSkill(payload).unwrap();
    setToastMsg({ type: 'success', message: `Added ${payload.name}` });
  };

  const handleLevelChange = async (skillId, level) => {
    try {
      await updateSkill({ skillId, level }).unwrap();
      setToastMsg({ type: 'success', message: 'Proficiency updated' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not update proficiency' });
    }
  };

  const handleRemove = async (skillId, name) => {
    try {
      await removeSkill(skillId).unwrap();
      setToastMsg({ type: 'success', message: `Removed ${name}` });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not remove skill' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-sky-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-sky-950/20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
              Student Workspace
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
              Skill Inventory
            </h1>
            <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
              Search, tag, and rate your technical and soft skills to unlock better opportunity matches.
            </p>
          </div>
          <div className="w-full sm:w-64">
            <ProgressCard
              title="Skill Readiness"
              current={Math.min(skills.length, 10)}
              total={10}
              subtitle={`${skills.length} skill${skills.length === 1 ? '' : 's'} verified`}
              accent="indigo"
            />
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-900 dark:text-white">
          <Code2 size={16} className="text-primary-600" /> Add a Skill
        </h2>
        <SkillPicker
          selectedSkills={skills}
          onAdd={handleAdd}
          isAdding={isAdding}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-ink-900 dark:text-white">
            Your Skills ({filteredSkills.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {['all', 'beginner', 'intermediate', 'advanced', 'expert'].map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                  levelFilter === lvl
                    ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                    : 'bg-ink-100 text-ink-600 hover:bg-ink-200 dark:bg-ink-800 dark:text-ink-300'
                }`}
              >
                {lvl} ({counts[lvl] || 0})
              </button>
            ))}
          </div>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="rounded-xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-400 dark:border-ink-800">
            No skills in this category yet. Use the SkillPicker above to add your first skill.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((skill) => (
              <div
                key={skill._id || skill.name}
                className="flex flex-col justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-4 transition hover:border-ink-200 dark:border-ink-800 dark:bg-ink-950/40"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                      <h3 className="text-sm font-semibold text-ink-900 dark:text-white">
                        {skill.name}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">
                      {skill.yearsOfExperience ? `${skill.yearsOfExperience} yr(s) experience` : 'Self-assessed'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${skill.name}`}
                    onClick={() => handleRemove(skill._id, skill.name)}
                    className="rounded-lg p-1.5 text-ink-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-ink-100 pt-2.5 dark:border-ink-800">
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${LEVEL_STYLES[skill.level] || LEVEL_STYLES.beginner}`}>
                    {skill.level}
                  </span>
                  <select
                    aria-label={`Change proficiency for ${skill.name}`}
                    value={skill.level}
                    onChange={(e) => handleLevelChange(skill._id, e.target.value)}
                    className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-xs text-ink-700 outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
