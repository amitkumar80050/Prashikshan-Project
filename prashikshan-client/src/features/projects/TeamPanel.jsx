import { useState } from 'react';
import { Check, Mail, Plus, UserRound, X } from 'lucide-react';
import {
  useAddTeamMemberMutation,
  useGetProjectApplicationsQuery,
  useGetProjectQuery,
  useRemoveTeamMemberMutation,
  useReviewProjectApplicationMutation,
} from './projectApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';

function displayName(user) {
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'Student';
}

export default function TeamPanel({ project, isManager = false, canAccess = false }) {
  const [addTeamMember, { isLoading: isAdding }] = useAddTeamMemberMutation();
  const [removeTeamMember, { error: removeError }] = useRemoveTeamMemberMutation();
  const [reviewApplication, { error: reviewError }] = useReviewProjectApplicationMutation();
  const { data: applications = [], isLoading: isLoadingApplications } = useGetProjectApplicationsQuery(
    project._id,
    { skip: !isManager }
  );
  const { refetch } = useGetProjectQuery(project._id, { skip: !canAccess });
  const [open, setOpen] = useState(false);
  const [activeView, setActiveView] = useState('team');
  const [studentId, setStudentId] = useState('');
  const [actionError, setActionError] = useState('');

  const handleAdd = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await addTeamMember({ projectId: project._id, studentId: studentId.trim() }).unwrap();
      await refetch();
      setStudentId('');
      setOpen(false);
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to add this student.');
    }
  };

  const handleReview = async (applicationId, status) => {
    setActionError('');
    try {
      await reviewApplication({ projectId: project._id, applicationId, status }).unwrap();
      await refetch();
    } catch (error) {
      setActionError(error?.data?.message || 'Unable to update this application.');
    }
  };

  const pendingApplications = applications.filter((application) => application.status === 'pending');
  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">Project team</h2>
          <p className="mt-1 text-sm text-ink-500">{project.teamMemberIds?.length || 0} of {project.teamSize || 5} spots filled</p>
        </div>
        {isManager && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveView('applications')}
              className={`rounded-xl px-3 py-2 text-sm font-medium ${activeView === 'applications' ? 'bg-violet-100 text-violet-800' : 'bg-ink-50 text-ink-600 hover:bg-ink-100'}`}
            >
              Applications {pendingApplications.length > 0 && <span className="ml-1 rounded-full bg-white px-1.5 py-0.5 text-xs">{pendingApplications.length}</span>}
            </button>
            <button
              type="button"
              onClick={() => { setActiveView('team'); setOpen(true); }}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <Plus size={15} /> Add by ID
            </button>
          </div>
        )}
      </div>

      {(actionError || removeError || reviewError) && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError || removeError?.data?.message || reviewError?.data?.message || 'Unable to update project team.'}
        </p>
      )}

      {activeView === 'applications' && isManager ? (
        <div className="space-y-3">
          {isLoadingApplications ? <p className="text-sm text-ink-500">Loading applications…</p> : applications.length ? applications.map((application) => {
            const applicant = application.studentId;
            return (
              <article key={application._id} className="rounded-2xl border border-ink-100 bg-paper p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-700">
                    {applicant?.profile?.avatar ? <img src={applicant.profile.avatar} alt="" className="h-11 w-11 rounded-full object-cover" /> : <UserRound size={19} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-ink-900">{displayName(applicant)}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                        application.status === 'accepted' ? 'bg-teal-50 text-teal-700' :
                          application.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                      }`}>{application.status}</span>
                    </div>
                    {applicant?.email && <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-400"><Mail size={13} /> {applicant.email}</p>}
                    {application.coverLetter && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-ink-600">{application.coverLetter}</p>}
                    {application.skills?.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{application.skills.map((skill) => <span key={skill} className="rounded-full bg-ink-50 px-2.5 py-1 text-[11px] text-ink-600">{skill}</span>)}</div>}
                  </div>
                  {application.status === 'pending' && (
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={() => handleReview(application._id, 'accepted')} className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-700"><Check size={14} /> Accept</button>
                      <button type="button" onClick={() => handleReview(application._id, 'rejected')} className="inline-flex items-center gap-1.5 rounded-xl bg-ink-50 px-3 py-2 text-xs font-semibold text-ink-600 hover:bg-red-50 hover:text-red-700"><X size={14} /> Decline</button>
                    </div>
                  )}
                </div>
              </article>
            );
          }) : (
            <div className="rounded-2xl border border-dashed border-ink-100 bg-paper p-10 text-center">
              <UserRound size={22} className="mx-auto text-ink-300" />
              <p className="mt-3 text-sm font-medium text-ink-800">No applications yet</p>
              <p className="mt-1 text-xs text-ink-400">Student applications will appear here.</p>
            </div>
          )}
        </div>
      ) : !canAccess ? (
        <p className="rounded-xl border border-ink-100 bg-paper p-5 text-sm text-ink-500">Join the project team to view member details.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            ...(project.mentorId ? [{ ...project.mentorId, _id: project.mentorId._id, role: 'mentor' }] : []),
            ...(project.teamMemberIds || []),
          ].map((member) => (
            <article key={member._id} className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-paper p-4 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-100 to-teal-100 text-sm font-semibold text-violet-700">
                {member.profile?.avatar ? <img src={member.profile.avatar} alt="" className="h-full w-full object-cover" /> : displayName(member).split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{displayName(member)}</p>
                <p className="truncate text-xs text-ink-400">{member.role === 'mentor' ? 'Project mentor' : (member.email || 'Project contributor')}</p>
              </div>
              {isManager && member.role !== 'mentor' && (
                <button type="button" onClick={() => removeTeamMember({ projectId: project._id, studentId: member._id })} aria-label={`Remove ${displayName(member)} from the team`} className="rounded-lg p-2 text-ink-300 hover:bg-red-50 hover:text-red-600">
                  <X size={16} />
                </button>
              )}
            </article>
          ))}
          {(project.teamMemberIds || []).length === 0 && !project.mentorId && <p className="text-sm text-ink-500">No team members yet. Accepted applicants will appear here.</p>}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add a student to the team">
        <form onSubmit={handleAdd} className="space-y-4">
          <p className="text-sm text-ink-500">Use the student’s account ID to add them directly to this workspace.</p>
          {actionError && <p role="alert" className="text-sm text-red-600">{actionError}</p>}
          <input value={studentId} onChange={(event) => setStudentId(event.target.value)} placeholder="Student account ID" required className="w-full rounded-xl border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400" />
          <Button type="submit" variant="accent" className="w-full justify-center" disabled={isAdding}>{isAdding ? 'Adding…' : 'Add member'}</Button>
        </form>
      </Modal>
    </section>
  );
}
