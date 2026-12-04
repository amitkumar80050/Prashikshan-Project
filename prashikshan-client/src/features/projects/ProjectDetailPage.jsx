import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FolderKanban,
  GitBranch,
  Layers3,
  Users,
} from 'lucide-react';
import {
  useGetProjectQuery,
  useGetMyProjectApplicationQuery,
  useApplyToProjectMutation,
  useUpdateProjectMutation,
  useWithdrawProjectApplicationMutation,
} from './projectApi';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import KanbanBoard from './KanbanBoard';
import TeamPanel from './TeamPanel';
import MilestonesPanel from './MilestonesPanel';
import GithubPanel from './GithubPanel';
import FilesPanel from './FilesPanel';
import EvaluationPanel from './EvaluationPanel';
import useAuth from '../../hooks/useAuth';

const TABS = [
  { label: 'Overview', icon: Layers3 },
  { label: 'Board', icon: FolderKanban },
  { label: 'Team', icon: Users },
  { label: 'Milestones', icon: CalendarDays },
  { label: 'Files', icon: ArrowUpRight },
  { label: 'GitHub', icon: GitBranch },
  { label: 'Evaluation', icon: CheckCircle2 },
];
const MANAGER_ROLES = ['company_hr', 'recruiter', 'college_admin', 'placement_officer', 'super_admin', 'mentor', 'trainer'];

function sameId(first, second) {
  return String(first?._id || first || '') === String(second?._id || second || '');
}

function Overview({ project, isManager, onApply, application, applying, onReview, onWithdraw, withdrawing, withdrawError }) {
  const progress = project.progress ?? (project.tasks?.length
    ? Math.round((project.tasks.filter((task) => task.status === 'done').length / project.tasks.length) * 100)
    : 0);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">Project brief</p>
          <h2 className="mt-2 font-display text-xl font-semibold text-ink-900">The challenge</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-600">{project.description}</p>
          {project.skills?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {project.skills.map((skill) => (
                <span key={skill} className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700">{skill}</span>
              ))}
            </div>
          )}
        </section>
        {project.statusHistory?.length > 0 && (
          <section className="rounded-2xl border border-ink-100 bg-paper p-5 sm:p-7">
            <h2 className="font-display text-lg font-semibold text-ink-900">Project journey</h2>
            <ol className="mt-5 space-y-4">
              {[...project.statusHistory].reverse().map((change, index) => (
                <li key={`${change.to}-${change.changedAt || index}`} className="flex gap-3">
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${index === 0 ? 'bg-violet-500' : 'bg-ink-200'}`} />
                  <div>
                    <p className="text-sm font-medium capitalize text-ink-800">{String(change.to).replaceAll('_', ' ')}</p>
                    <p className="mt-0.5 text-xs text-ink-400">{change.changedAt ? new Date(change.changedAt).toLocaleDateString() : 'Status updated'}</p>
                    {change.note && <p className="mt-1 text-xs text-ink-500">{change.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>
      <aside className="space-y-4">
        <section className="rounded-2xl border border-ink-100 bg-paper p-5">
          <h2 className="font-display text-base font-semibold text-ink-900">At a glance</h2>
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-ink-500"><Users size={16} /> Team size</span>
              <span className="font-medium text-ink-800">{project.teamMemberIds?.length || 0} / {project.teamSize || 5}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-ink-500"><Clock3 size={16} /> Duration</span>
              <span className="font-medium text-ink-800">{project.durationWeeks ? `${project.durationWeeks} weeks` : 'Flexible'}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-ink-500"><CalendarDays size={16} /> Deadline</span>
              <span className="font-medium text-ink-800">{project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Not set'}</span>
            </div>
            <div>
              <div className="mb-2 flex justify-between text-xs text-ink-500"><span>Project progress</span><span>{progress}%</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-ink-50">
                <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-teal-400 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          </div>
          {!isManager && project.status === 'open' && (
            <div className="mt-5 border-t border-ink-50 pt-4">
              {application?.status === 'pending' ? (
                <div className="rounded-xl bg-amber-50 px-3 py-2.5">
                  <p className="text-sm font-medium text-amber-800">Application submitted — waiting for the project team.</p>
                  <button type="button" onClick={onWithdraw} disabled={withdrawing} className="mt-2 text-xs font-semibold text-amber-900 underline disabled:opacity-60">
                    {withdrawing ? 'Withdrawing…' : 'Withdraw application'}
                  </button>
                  {withdrawError && <p role="alert" className="mt-2 text-xs text-red-700">{withdrawError.data?.message || 'Unable to withdraw your application.'}</p>}
                </div>
              ) : application?.status === 'accepted' ? (
                <p className="rounded-xl bg-teal-50 px-3 py-2.5 text-sm font-medium text-teal-800">You’re on the team. Welcome aboard!</p>
              ) : application?.status === 'rejected' ? (
                <p className="rounded-xl bg-ink-50 px-3 py-2.5 text-sm text-ink-600">This application was not selected.</p>
              ) : (
                <Button variant="accent" className="w-full justify-center" disabled={applying} onClick={onApply}>
                  {applying ? 'Applying…' : 'Apply to join the team'}
                </Button>
              )}
            </div>
          )}
          {isManager && project.status === 'in_progress' && (
            <div className="mt-5 border-t border-ink-50 pt-4">
              <Button variant="outline" className="w-full justify-center" onClick={onReview}>Send for review</Button>
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const { user, role } = useAuth();
  const { data: project, isLoading, isError, error } = useGetProjectQuery(projectId);
  const [activeTab, setActiveTab] = useState('Overview');
  const [applicationOpen, setApplicationOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applicationSkills, setApplicationSkills] = useState('');
  const [applyToProject, { isLoading: isApplying, error: applicationError }] = useApplyToProjectMutation();
  const [withdrawProjectApplication, { isLoading: isWithdrawing, error: withdrawError }] = useWithdrawProjectApplicationMutation();
  const [updateProject, { isLoading: isUpdating, error: updateError }] = useUpdateProjectMutation();
  const { data: application } = useGetMyProjectApplicationQuery(projectId, { skip: role !== 'student' });
  const isManager = MANAGER_ROLES.includes(role) && (
    role === 'super_admin'
    || sameId(project?.owner, user?.id)
    || (role === 'mentor' && sameId(project?.mentorId, user?.id))
    || (['company_hr', 'recruiter'].includes(role) && sameId(project?.companyId, user?.company))
    || (['college_admin', 'placement_officer', 'trainer'].includes(role) && sameId(project?.collegeId, user?.college))
  );
  const hasWorkspaceAccess = isManager || Boolean(project?.teamMemberIds?.some((member) => sameId(member, user?.id)));

  if (isLoading) {
    return <div className="mx-auto max-w-7xl animate-pulse space-y-4"><div className="h-8 w-1/3 rounded bg-ink-50" /><div className="h-36 rounded-2xl bg-ink-50" /><div className="h-72 rounded-2xl bg-ink-50" /></div>;
  }
  if (isError || !project) {
    return (
      <div role="alert" className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-red-50 p-6 text-red-800">
        <p className="font-semibold">Unable to open this project.</p>
        <p className="mt-1 text-sm">{error?.data?.message || 'It may have been removed or you may not have workspace access.'}</p>
        <Link to="/projects" className="mt-4 inline-flex text-sm font-semibold underline">Back to projects</Link>
      </div>
    );
  }

  const submitApplication = async (event) => {
    event.preventDefault();
    try {
      await applyToProject({
        projectId,
        coverLetter,
        skills: applicationSkills.split(',').map((skill) => skill.trim()).filter(Boolean),
      }).unwrap();
      setApplicationOpen(false);
      setCoverLetter('');
      setApplicationSkills('');
    } catch {
      // The mutation error is displayed in the application form.
    }
  };
  const sendForReview = async () => {
    await updateProject({ projectId, status: 'review', expectedUpdatedAt: project.updatedAt });
  };
  const withdrawApplication = async () => {
    await withdrawProjectApplication(projectId);
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 pb-10">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-medium text-ink-500 transition hover:text-violet-700">
        <ArrowLeft size={16} /> All projects
      </Link>
      <section className="rounded-3xl border border-ink-100 bg-paper p-5 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              {project.difficulty && <span className="rounded-full bg-ink-50 px-3 py-1 text-xs font-medium capitalize text-ink-600">{project.difficulty}</span>}
              {project.category && <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">{project.category}</span>}
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-900 sm:text-3xl">{project.title}</h1>
            <p className="mt-2 text-sm text-ink-500">
              {project.owner?.firstName ? `Posted by ${project.owner.firstName} ${project.owner.lastName || ''}` : 'Industry project'}
              {project.mentorId?.firstName && ` · Mentored by ${project.mentorId.firstName} ${project.mentorId.lastName || ''}`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-ink-50 px-4 py-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-violet-600"><Users size={19} /></span>
            <div><p className="text-sm font-semibold text-ink-900">{project.teamMemberIds?.length || 0} / {project.teamSize || 5}</p><p className="text-xs text-ink-500">team members</p></div>
          </div>
        </div>
        {project.githubRepoUrl && (
          <a href={project.githubRepoUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-violet-700 hover:underline">
            <GitBranch size={15} /> View repository <ArrowUpRight size={14} />
          </a>
        )}
      </section>

      <nav aria-label="Project workspace" className="-mx-1 flex gap-1 overflow-x-auto border-b border-ink-100 px-1">
        {TABS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => setActiveTab(label)}
            aria-current={activeTab === label ? 'page' : undefined}
            className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition sm:px-4 ${
              activeTab === label ? 'border-violet-600 text-violet-700' : 'border-transparent text-ink-500 hover:text-ink-900'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </nav>

      {activeTab === 'Overview' && (
        <Overview
          project={project}
          isManager={isManager}
          application={application}
          applying={isApplying}
          onApply={() => setApplicationOpen(true)}
          onReview={sendForReview}
          onWithdraw={withdrawApplication}
          withdrawing={isWithdrawing}
          withdrawError={withdrawError}
        />
      )}
      {activeTab === 'Board' && <KanbanBoard project={project} canEdit={hasWorkspaceAccess} isManager={isManager} />}
      {activeTab === 'Team' && <TeamPanel project={project} isManager={isManager} canAccess={hasWorkspaceAccess} />}
      {activeTab === 'Milestones' && <MilestonesPanel project={project} canEdit={hasWorkspaceAccess} isManager={isManager} />}
      {activeTab === 'Files' && <FilesPanel project={project} canAccess={hasWorkspaceAccess} isManager={isManager} />}
      {activeTab === 'GitHub' && <GithubPanel project={project} canAccess={hasWorkspaceAccess} />}
      {activeTab === 'Evaluation' && <EvaluationPanel project={project} isManager={isManager} />}

      {applicationOpen && (
        <Modal open onClose={() => setApplicationOpen(false)} title="Apply to this project">
          <form onSubmit={submitApplication} className="space-y-4">
            <p className="text-sm leading-6 text-ink-500">Tell the project team why you’re interested and what you’d bring. You can update your skills on your profile.</p>
            {applicationError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{applicationError.data?.message || 'Your application could not be submitted.'}</p>}
            <label className="block text-sm font-medium text-ink-700">
              Relevant skills <span className="font-normal text-ink-400">(comma separated)</span>
              <input value={applicationSkills} onChange={(event) => setApplicationSkills(event.target.value)} placeholder="JavaScript, UI design, SQL" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
            <label className="block text-sm font-medium text-ink-700">
              Short note
              <textarea value={coverLetter} onChange={(event) => setCoverLetter(event.target.value)} maxLength={3000} rows={5} placeholder="Share your interest, relevant experience, and availability…" className="mt-1.5 w-full resize-y rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
            <Button type="submit" variant="accent" className="w-full justify-center" disabled={isApplying}>
              {isApplying ? 'Submitting…' : 'Submit application'}
            </Button>
          </form>
        </Modal>
      )}
      {updateError && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{updateError.data?.message || 'Unable to update project status.'}</p>}
      {isUpdating && <span className="sr-only" role="status">Updating project</span>}
    </main>
  );
}
