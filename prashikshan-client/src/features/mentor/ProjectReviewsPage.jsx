import { useState } from 'react';
import { useGetMyProjectsQuery, useReviewProjectMutation, useGetProjectReviewsQuery } from './mentorApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';

function ProjectRow({ project }) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState('');
  const [rating, setRating] = useState(5);
  const [suggestedImprovements, setSuggestedImprovements] = useState('');
  const [reviewProject, { isLoading }] = useReviewProjectMutation();
  const { data: reviews = [] } = useGetProjectReviewsQuery(project._id, { skip: !open });

  const handleSubmit = async () => {
    await reviewProject({ projectId: project._id, rating: Number(rating), comments, suggestedImprovements }).unwrap();
    setComments('');
    setSuggestedImprovements('');
    setOpen(false);
  };

  return (
    <div className="rounded-card border border-ink-100 bg-paper p-5 shadow-card">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-ink-900">{project.title}</h3>
        <Button variant="outline" onClick={() => setOpen(true)}>
          Add review
        </Button>
      </div>
      <p className="mb-3 text-sm text-ink-500">
        {project.teamMemberIds?.length || 0} team member(s) · {project.status}
      </p>

      {reviews.length > 0 && (
        <div className="space-y-2 border-t border-ink-100 pt-3">
          {reviews.map((r) => (
            <div key={r._id} className="text-sm">
              <div className="flex items-center gap-2">
                <StatusBadge status={`${r.rating} / 5`} />
                <span className="text-ink-300">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-ink-700">{r.comments}</p>
              {r.suggestedImprovements && <p className="mt-1 text-xs text-ink-500">Next steps: {r.suggestedImprovements}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={`Review: ${project.title}`}>
        <div className="space-y-4">
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            rows={4}
            placeholder="Review summary and specific feedback"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          />
          <select
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
          >
            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} / 5 stars</option>)}
          </select>
          <textarea value={suggestedImprovements} onChange={(e) => setSuggestedImprovements(e.target.value)} rows={2} placeholder="Suggested next steps (optional)" className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500" />
          <Button variant="accent" className="w-full" disabled={!comments.trim() || isLoading} onClick={handleSubmit}>
            Submit review
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default function ProjectReviewsPage() {
  const { data: projects = [], isLoading } = useGetMyProjectsQuery();

  if (isLoading) return <p className="text-ink-500">Loading projects…</p>;

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Project Reviews</h1>
      <div className="space-y-4">
        {projects.map((project) => (
          <ProjectRow key={project._id} project={project} />
        ))}
        {projects.length === 0 && <p className="text-ink-500">No projects assigned yet.</p>}
      </div>
    </div>
  );
}
