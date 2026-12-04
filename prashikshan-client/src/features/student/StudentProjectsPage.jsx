import { useMemo, useState } from 'react';
import {
  Edit3,
  ExternalLink,
  FolderKanban,
  Github,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  useGetMyStudentProfileQuery,
  useAddPortfolioProjectMutation,
  useUpdatePortfolioProjectMutation,
  useRemovePortfolioProjectMutation,
  useSyncGithubMutation,
} from './studentApi';
import Button from '../../components/Button';
import { SkeletonText } from '../../components/ui/Skeleton';
import Toast from '../../components/ui/Toast';

const EMPTY_PROJECT = {
  title: '',
  description: '',
  techStackText: '',
  repoUrl: '',
  liveUrl: '',
};

export default function StudentProjectsPage() {
  const { data, isLoading, isError, refetch } = useGetMyStudentProfileQuery();
  const [addProject, { isLoading: isAdding }] = useAddPortfolioProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdatePortfolioProjectMutation();
  const [removeProject] = useRemovePortfolioProjectMutation();
  const [syncGithub, { isLoading: isSyncing }] = useSyncGithubMutation();
  const [toastMsg, setToastMsg] = useState(null);

  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [formError, setFormError] = useState('');

  const projects = data?.data?.portfolio?.projects || [];
  const githubStats = data?.data?.portfolio?.githubStats;

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        (p.title || '').toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.techStack || []).some((t) => t.toLowerCase().includes(q))
    );
  }, [projects, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_PROJECT);
    setFormError('');
    setDrawerOpen(true);
  };

  const openEdit = (project) => {
    setEditingId(project._id);
    setForm({
      title: project.title || '',
      description: project.description || '',
      techStackText: (project.techStack || []).join(', '),
      repoUrl: project.repoUrl || project.link || '',
      liveUrl: project.liveUrl || '',
    });
    setFormError('');
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Project title is required.');
      return;
    }

    const techStack = form.techStackText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      techStack,
      repoUrl: form.repoUrl.trim() || undefined,
      liveUrl: form.liveUrl.trim() || undefined,
      link: form.liveUrl.trim() || form.repoUrl.trim() || undefined,
    };

    try {
      if (editingId) {
        await updateProject({ projectId: editingId, ...payload }).unwrap();
        setToastMsg({ type: 'success', message: 'Project updated' });
      } else {
        await addProject(payload).unwrap();
        setToastMsg({ type: 'success', message: 'Project added to portfolio' });
      }
      setDrawerOpen(false);
    } catch (err) {
      setFormError(err?.data?.message || 'Could not save project.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await removeProject(id).unwrap();
      setToastMsg({ type: 'success', message: 'Project removed' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not remove project' });
    }
  };

  const handleSyncGithub = async () => {
    try {
      await syncGithub().unwrap();
      setToastMsg({ type: 'success', message: 'GitHub stats synced' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Add your GitHub link in Portfolio Links first.' });
    }
  };

  if (isLoading) return <SkeletonText lines={8} />;
  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 p-4 text-sm text-red-600">
        Could not load projects.{' '}
        <button type="button" onClick={refetch} className="font-semibold underline">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-ink-100 bg-gradient-to-br from-white to-violet-50/70 p-6 shadow-sm dark:border-ink-800 dark:from-ink-900 dark:to-violet-950/20">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-600">
            Student Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
            Projects Showcase
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            Document your academic and personal builds with tech stacks, GitHub repos, and live demos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" iconLeft={RefreshCw} loading={isSyncing} onClick={handleSyncGithub}>
            Sync GitHub
          </Button>
          <Button variant="primary" size="sm" iconLeft={Plus} onClick={openCreate}>
            Add Project
          </Button>
        </div>
      </div>

      {githubStats?.publicRepos !== undefined && (
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-ink-100 bg-white px-4 py-3 text-xs text-ink-600 shadow-xs dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-900 dark:text-white">
            <Github size={15} /> GitHub Snapshot:
          </span>
          <span>{githubStats.publicRepos} public repositories</span>
          <span>· {githubStats.followers || 0} followers</span>
        </div>
      )}

      <div className="relative max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter by title or tech stack…"
          className="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
        />
      </div>

      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-10 text-center dark:border-ink-800 dark:bg-ink-900">
          <FolderKanban size={30} className="mx-auto text-ink-400" />
          <p className="mt-2 text-sm font-semibold text-ink-800 dark:text-ink-200">
            No projects found
          </p>
          <p className="mt-1 text-xs text-ink-500">
            Showcase your best work by adding a project with repository and demo links.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const repo = project.repoUrl || project.link;
            const live = project.liveUrl;
            return (
              <article
                key={project._id}
                className="flex flex-col justify-between rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md dark:border-ink-800 dark:bg-ink-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                      {project.title}
                    </h2>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${project.title}`}
                        onClick={() => openEdit(project)}
                        className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-primary-600 dark:hover:bg-ink-800"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${project.title}`}
                        onClick={() => handleDelete(project._id)}
                        className="rounded-lg p-1.5 text-ink-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  {project.description && (
                    <p className="mt-2 text-xs leading-relaxed text-ink-600 dark:text-ink-300 line-clamp-3">
                      {project.description}
                    </p>
                  )}
                  {(project.techStack || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-4 border-t border-ink-100 pt-3 text-xs font-medium dark:border-ink-800">
                  {repo && (
                    <a
                      href={repo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-ink-700 hover:text-primary-600 dark:text-ink-300"
                    >
                      <Github size={13} /> Code <ExternalLink size={11} />
                    </a>
                  )}
                  {live && (
                    <a
                      href={live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary-600 hover:underline dark:text-primary-400"
                    >
                      <Globe size={13} /> Live Demo <ExternalLink size={11} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-5 flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="text-base font-semibold text-ink-900 dark:text-white">
                {editingId ? 'Edit Project' : 'Add Project'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1 text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. AI Resume Matcher"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Problem Summary &amp; Solution
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the problem solved, architecture, and outcomes..."
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Tech Stack (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.techStackText}
                  onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                  placeholder="React, Node.js, MongoDB, Tailwind CSS"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Repository URL (GitHub/GitLab)
                </label>
                <input
                  type="url"
                  value={form.repoUrl}
                  onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
                  placeholder="https://github.com/username/project"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-200 mb-1">
                  Live Demo URL
                </label>
                <input
                  type="url"
                  value={form.liveUrl}
                  onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                  placeholder="https://my-project.vercel.app"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setDrawerOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" loading={isAdding || isUpdating}>
                  {editingId ? 'Save Changes' : 'Create Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
