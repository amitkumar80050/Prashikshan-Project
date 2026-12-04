import { useState } from 'react';
import { Github, Linkedin, Globe, RefreshCw, Trash2 } from 'lucide-react';
import {
  useUpdatePortfolioLinksMutation, useAddPortfolioProjectMutation,
  useRemovePortfolioProjectMutation, useSyncGithubMutation,
} from '../studentApi';
import Button from '../../../components/Button';

export default function PortfolioSection({ portfolio }) {
  const [updateLinks, { isLoading: savingLinks }] = useUpdatePortfolioLinksMutation();
  const [addProject, { isLoading: addingProject }] = useAddPortfolioProjectMutation();
  const [removeProject] = useRemovePortfolioProjectMutation();
  const [syncGithub, { isLoading: syncing, error: syncError }] = useSyncGithubMutation();

  const [links, setLinks] = useState({
    github: portfolio?.socialLinks?.github || '',
    linkedin: portfolio?.socialLinks?.linkedin || '',
    website: portfolio?.socialLinks?.website || '',
  });
  const [project, setProject] = useState({ title: '', description: '', link: '', techStack: '' });
  const [linksError, setLinksError] = useState('');
  const [linksSaved, setLinksSaved] = useState(false);
  const [projectError, setProjectError] = useState('');

  const normalizeUrl = (value) => {
    const trimmed = value.trim();
    if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const handleLinksSubmit = async (e) => {
    e.preventDefault();
    setLinksError('');
    setLinksSaved(false);
    const normalizedLinks = Object.fromEntries(Object.entries(links).map(([key, value]) => [key, normalizeUrl(value)]));
    for (const [label, value] of Object.entries(normalizedLinks)) {
      if (value) {
        try {
          const parsed = new URL(value);
          if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Invalid protocol');
        } catch {
          setLinksError(`Enter a valid URL for ${label}.`);
          return;
        }
      }
    }
    try {
      await updateLinks(normalizedLinks).unwrap();
      setLinks(normalizedLinks);
      setLinksSaved(true);
    } catch (error) {
      setLinksError(error?.data?.message || 'Could not save portfolio links. Please try again.');
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setProjectError('');
    try {
      await addProject({ ...project, link: normalizeUrl(project.link), techStack: project.techStack.split(',').map((t) => t.trim()).filter(Boolean) }).unwrap();
      setProject({ title: '', description: '', link: '', techStack: '' });
    } catch (error) {
      setProjectError(error?.data?.message || 'Could not add project. Please try again.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Social links</h3>
        <form onSubmit={handleLinksSubmit} className="max-w-md space-y-3">
          <div className="flex items-center gap-2">
            <Github size={16} className="text-ink-400" />
            <input placeholder="GitHub profile URL" value={links.github} onChange={(e) => setLinks((l) => ({ ...l, github: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          </div>
          <div className="flex items-center gap-2">
            <Linkedin size={16} className="text-ink-400" />
            <input placeholder="LinkedIn profile URL" value={links.linkedin} onChange={(e) => setLinks((l) => ({ ...l, linkedin: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          </div>
          <div className="flex items-center gap-2">
            <Globe size={16} className="text-ink-400" />
            <input placeholder="Personal website" value={links.website} onChange={(e) => setLinks((l) => ({ ...l, website: e.target.value }))}
              className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          </div>
          <Button type="submit" variant="accent" disabled={savingLinks}>
            {savingLinks ? 'Saving…' : 'Save links'}
          </Button>
          {linksError && <p role="alert" className="text-sm text-red-600">{linksError}</p>}
          {linksSaved && <p role="status" className="text-sm text-emerald-700">Portfolio links saved.</p>}
        </form>

        {links.github && (
          <div className="mt-3">
            <button onClick={() => syncGithub()} disabled={syncing} className="flex items-center gap-1.5 text-xs font-medium text-accent-600 hover:underline">
              <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
              {syncing ? 'Syncing…' : 'Sync GitHub stats'}
            </button>
            {syncError && <p className="mt-1 text-xs text-red-600">{syncError.data?.message}</p>}
            {portfolio?.githubStats && (
              <p className="mt-1 text-xs text-ink-400">
                {portfolio.githubStats.publicRepos} public repos · {portfolio.githubStats.followers} followers
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold">Projects</h3>
        <div className="mb-4 space-y-2">
          {(portfolio?.projects || []).length === 0 && <p className="text-sm text-ink-400">No projects added yet.</p>}
          {(portfolio?.projects || []).map((p) => (
            <div key={p._id} className="flex items-center justify-between rounded-card border border-ink-100 p-3 dark:border-ink-800">
              <div>
                <p className="text-sm font-medium">{p.title}</p>
                {p.techStack?.length > 0 && <p className="text-xs text-ink-400">{p.techStack.join(', ')}</p>}
              </div>
              <button onClick={() => removeProject(p._id)} aria-label="Remove" className="text-ink-400 hover:text-red-600">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleProjectSubmit} className="max-w-lg space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <h4 className="text-sm font-semibold">Add project</h4>
          <input placeholder="Title" required value={project.title} onChange={(e) => setProject((p) => ({ ...p, title: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <textarea placeholder="Description" rows={2} value={project.description} onChange={(e) => setProject((p) => ({ ...p, description: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Link (optional)" value={project.link} onChange={(e) => setProject((p) => ({ ...p, link: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Tech stack (comma separated)" value={project.techStack} onChange={(e) => setProject((p) => ({ ...p, techStack: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <Button type="submit" variant="accent" disabled={addingProject}>
            {addingProject ? 'Adding…' : 'Add project'}
          </Button>
          {projectError && <p role="alert" className="text-sm text-red-600">{projectError}</p>}
        </form>
      </div>
    </div>
  );
}
