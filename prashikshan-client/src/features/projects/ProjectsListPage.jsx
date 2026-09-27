import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FolderKanban } from 'lucide-react';
import { useGetProjectsQuery, useCreateProjectMutation } from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import useAuth from '../../hooks/useAuth';

export default function ProjectsListPage() {
  const { role } = useAuth();
  const { data, isLoading } = useGetProjectsQuery({ page: 1, limit: 20 });
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubRepoUrl, setGithubRepoUrl] = useState('');

  const canCreate = ['mentor', 'company_hr', 'college_admin', 'placement_officer', 'super_admin'].includes(role);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createProject({ title, description, githubRepoUrl }).unwrap();
    setOpen(false);
    setTitle('');
    setDescription('');
    setGithubRepoUrl('');
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-900">Live Projects</h1>
        {canCreate && (
          <Button variant="accent" onClick={() => setOpen(true)}>
            <Plus size={16} /> New project
          </Button>
        )}
      </div>

      {isLoading ? (
        <p className="text-ink-500">Loading projects…</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(data?.items || []).map((project) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="rounded-card border border-ink-100 bg-paper p-5 shadow-card transition-colors hover:border-ink-300"
            >
              <div className="mb-2 flex items-center justify-between">
                <FolderKanban size={18} className="text-amber-600" />
                <StatusBadge status={project.status} />
              </div>
              <h3 className="mb-1 font-display text-base font-semibold text-ink-900">{project.title}</h3>
              <p className="mb-3 line-clamp-2 text-sm text-ink-500">{project.description}</p>
              <p className="text-xs text-ink-300">{project.teamMemberIds?.length || 0} team member(s)</p>
            </Link>
          ))}
          {(data?.items || []).length === 0 && <p className="text-ink-500">No projects yet.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create a new project">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title"
            required
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <input
            value={githubRepoUrl}
            onChange={(e) => setGithubRepoUrl(e.target.value)}
            placeholder="GitHub repo URL (optional)"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <Button type="submit" variant="accent" className="w-full" disabled={isCreating}>
            {isCreating ? 'Creating…' : 'Create project'}
          </Button>
        </form>
      </Modal>
    </div>
  );
}