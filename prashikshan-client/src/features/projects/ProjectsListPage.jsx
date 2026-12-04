import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock3,
  Code2,
  FolderKanban,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useGetProjectsQuery, useCreateProjectMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import useAuth from '../../hooks/useAuth';

const CAN_PUBLISH = ['mentor', 'company_hr', 'college_admin', 'placement_officer', 'super_admin', 'trainer', 'recruiter'];

function ErrorMessage({ error }) {
  if (!error) return null;
  const message = error?.data?.message || error?.message || 'Something went wrong. Please try again.';
  return <p role="alert" className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>;
}

export default function ProjectsListPage() {
  const { role } = useAuth();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const { data, isLoading, isError, error } = useGetProjectsQuery({
    page: 1,
    limit: 50,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(difficulty ? { difficulty } : {}),
  });
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [open, setOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    skills: '',
    durationWeeks: '',
    teamSize: '5',
    difficulty: 'intermediate',
    deadline: '',
    githubRepoUrl: '',
  });

  const projects = data?.items || [];
  const canCreate = CAN_PUBLISH.includes(role);
  const setField = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const handleCreate = async (event) => {
    event.preventDefault();
    setCreateError('');
    try {
      let repoUrl = form.githubRepoUrl.trim();
      if (repoUrl) {
        const ghIdx = repoUrl.indexOf('github.com');
        if (ghIdx !== -1) {
          repoUrl = 'https://' + repoUrl.slice(ghIdx).replace(/^\/+/, '');
        } else if (!repoUrl.startsWith('http://') && !repoUrl.startsWith('https://')) {
          repoUrl = 'https://' + repoUrl;
        }
      }
      if (/^https?:\/\/(?:www\.)?github\.com\/?$/i.test(repoUrl)) {
        repoUrl = '';
      }

      await createProject({
        ...form,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        durationWeeks: form.durationWeeks ? Number(form.durationWeeks) : undefined,
        teamSize: Number(form.teamSize),
        deadline: form.deadline || undefined,
        githubRepoUrl: repoUrl || undefined,
      }).unwrap();
      setOpen(false);
      setForm({
        title: '', description: '', skills: '', durationWeeks: '', teamSize: '5',
        difficulty: 'intermediate', deadline: '', githubRepoUrl: '',
      });
    } catch (err) {
      const detailedMsg =
        err?.data?.errors?.map((e) => e.message || `${e.field}: ${e.msg}`).join(', ') ||
        err?.data?.message ||
        'Unable to publish this project. Please check the details and try again.';
      setCreateError(detailedMsg);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-8 pb-10">
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#171a36] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-14 -top-24 -z-10 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-violet-100">
              <Sparkles size={14} /> Real briefs. Real teams. Real experience.
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Build something that matters.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100/80 sm:text-base">
              Team up with industry mentors, solve practical challenges, and turn your skills into work you can show.
            </p>
          </div>
          {canCreate && (
            <Button variant="accent" onClick={() => setOpen(true)} className="w-full justify-center sm:w-auto">
              <Plus size={17} /> Post a project
            </Button>
          )}
        </div>
        <div className="mt-8 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
            <p className="text-2xl font-semibold text-white">{data?.meta?.total ?? projects.length}</p>
            <p className="mt-1 text-xs text-indigo-100/70">Live opportunities</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4">
            <p className="text-2xl font-semibold text-white">4–12</p>
            <p className="mt-1 text-xs text-indigo-100/70">Weeks of collaboration</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[0.07] p-4 sm:col-span-1">
            <p className="text-2xl font-semibold text-white">1 team</p>
            <p className="mt-1 text-xs text-indigo-100/70">One shared outcome</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="project-marketplace-heading">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600">Explore opportunities</p>
            <h2 id="project-marketplace-heading" className="mt-1 font-display text-2xl font-semibold text-ink-900">
              Find your next project
            </h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative block sm:w-72">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search projects"
                placeholder="Search projects or skills"
                className="w-full rounded-xl border border-ink-100 bg-paper py-2.5 pl-10 pr-3 text-sm text-ink-900 outline-none transition focus:border-violet-400"
              />
            </label>
            <select
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-xl border border-ink-100 bg-paper px-3 py-2.5 text-sm text-ink-700 outline-none focus:border-violet-400"
            >
              <option value="">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading projects">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className="h-64 animate-pulse rounded-2xl border border-ink-100 bg-paper p-5">
                <div className="h-4 w-24 rounded bg-ink-50" />
                <div className="mt-5 h-6 w-3/4 rounded bg-ink-50" />
                <div className="mt-3 h-16 rounded bg-ink-50" />
                <div className="mt-6 h-8 rounded bg-ink-50" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorMessage error={error} />
        ) : projects.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, index) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="group flex min-h-[275px] flex-col rounded-2xl border border-ink-100 bg-paper p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    ['bg-violet-50 text-violet-600', 'bg-teal-50 text-teal-600', 'bg-amber-50 text-amber-600'][index % 3]
                  }`}>
                    <FolderKanban size={19} />
                  </span>
                  <StatusBadge status={project.status} />
                </div>
                <h3 className="mt-4 line-clamp-2 font-display text-lg font-semibold text-ink-900 transition group-hover:text-violet-700">
                  {project.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-ink-500">
                  {project.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(project.skills || []).slice(0, 3).map((skill) => (
                    <span key={skill} className="rounded-full bg-ink-50 px-2.5 py-1 text-[11px] font-medium text-ink-600">
                      {skill}
                    </span>
                  ))}
                  {(project.skills || []).length > 3 && (
                    <span className="rounded-full bg-ink-50 px-2.5 py-1 text-[11px] text-ink-500">
                      +{project.skills.length - 3}
                    </span>
                  )}
                </div>
                <div className="mt-auto flex items-center justify-between border-t border-ink-50 pt-4 text-xs text-ink-500">
                  <span className="flex items-center gap-1.5"><Users size={14} /> Team of {project.teamSize || 5}</span>
                  <span className="flex items-center gap-1.5 capitalize"><Code2 size={14} /> {project.difficulty || 'intermediate'}</span>
                  {project.durationWeeks && <span className="flex items-center gap-1.5"><Clock3 size={14} /> {project.durationWeeks}w</span>}
                  <ArrowUpRight size={16} className="text-ink-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet-600" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-ink-100 bg-paper px-5 py-14 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <FolderKanban size={22} />
            </span>
            <h3 className="mt-4 font-display text-lg font-semibold text-ink-900">No matching projects yet</h3>
            <p className="mt-1 text-sm text-ink-500">Try another search or check back soon for new opportunities.</p>
            {(search || difficulty) && (
              <button type="button" onClick={() => { setSearch(''); setDifficulty(''); }} className="mt-4 text-sm font-medium text-violet-700 hover:underline">
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title="Publish an industry project">
        <form onSubmit={handleCreate} className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          {createError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{createError}</p>}
          <label className="block text-sm font-medium text-ink-700">
            Project title
            <input value={form.title} onChange={setField('title')} required minLength={3} maxLength={160} placeholder="e.g. Build a smart inventory dashboard" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm font-medium text-ink-700">
            Project brief
            <textarea value={form.description} onChange={setField('description')} required minLength={20} maxLength={10000} rows={4} placeholder="Describe the real-world challenge, intended outcome, and what the team will build." className="mt-1.5 w-full resize-y rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <label className="block text-sm font-medium text-ink-700">
            Skills <span className="font-normal text-ink-400">(comma separated)</span>
            <input value={form.skills} onChange={setField('skills')} placeholder="React, UX research, Python" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium text-ink-700">
              Difficulty
              <select value={form.difficulty} onChange={setField('difficulty')} className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper px-3 py-2.5 text-sm outline-none focus:border-violet-400">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>
            <label className="block text-sm font-medium text-ink-700">
              Team size
              <input type="number" min="1" max="50" value={form.teamSize} onChange={setField('teamSize')} required className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
            <label className="block text-sm font-medium text-ink-700">
              Duration <span className="font-normal text-ink-400">(weeks)</span>
              <input type="number" min="1" max="104" value={form.durationWeeks} onChange={setField('durationWeeks')} className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
            <label className="block text-sm font-medium text-ink-700">
              Application deadline
              <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.deadline} onChange={setField('deadline')} className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
            </label>
          </div>
          <label className="block text-sm font-medium text-ink-700">
            GitHub repository <span className="font-normal text-ink-400">(optional)</span>
            <input type="text" value={form.githubRepoUrl} onChange={setField('githubRepoUrl')} placeholder="https://github.com/org/repository" className="mt-1.5 w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-ink-50 pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink-100 px-4 py-2.5 text-sm font-medium text-ink-600 hover:bg-ink-50">
              <X size={15} /> Cancel
            </button>
            <Button type="submit" variant="accent" disabled={isCreating}>
              {isCreating ? 'Publishing…' : 'Publish project'}
            </Button>
          </div>
        </form>
      </Modal>
    </main>
  );
}
