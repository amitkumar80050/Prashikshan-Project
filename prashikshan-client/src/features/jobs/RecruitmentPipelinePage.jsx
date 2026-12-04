import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  List,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  useAddRecruiterNoteMutation,
  useAssignRecruitmentAssessmentMutation,
  useGetApplicationsForJobQuery,
  useGetRecruitmentAnalyticsQuery,
  useGetInterviewsForTargetQuery,
  useGetJobQuery,
  useIssueOfferMutation,
  useMatchCandidatesMutation,
  useExplainCandidateMatchMutation,
  useReviewRecruitmentAssessmentMutation,
  useUpdateApplicationStatusMutation,
  useUpdateInterviewFeedbackMutation,
} from './jobApi';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import StatusBadge from '../../components/StatusBadge';
import InterviewScheduler from './InterviewScheduler';
import MatchScoreCard from '../../components/jobs/MatchScoreCard';
import EvidenceList from '../../components/jobs/EvidenceList';
import ComparisonTable from '../../components/jobs/ComparisonTable';

const STAGES = [
  ['applied', 'Applied'],
  ['under_review', 'Screening'],
  ['shortlisted', 'Shortlisted'],
  ['assessment_pending', 'Assessment'],
  ['assessment_completed', 'Assessment review'],
  ['interview_scheduled', 'Interviews'],
  ['interview_completed', 'Interview review'],
  ['selected', 'Selected'],
  ['offered', 'Offer sent'],
  ['offer_accepted', 'Offer accepted'],
  ['joining', 'Joining'],
  ['placed', 'Placed'],
];

const NEXT_STAGES = {
  applied: [['under_review', 'Start screening'], ['shortlisted', 'Shortlist']],
  under_review: [['shortlisted', 'Shortlist']],
  interview_completed: [['selected', 'Select']],
  offer_accepted: [['joining', 'Joining']],
  joining: [['placed', 'Confirm joined']],
};

const EMPTY_ASSESSMENT = { title: '', instructions: '', dueAt: '' };
const EMPTY_OFFER = { salary: '', joiningDate: '' };

function nameOf(application) {
  const user = application.studentId?.user;
  return `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Candidate';
}

function skillsOf(application) {
  return (application.studentId?.skills || [])
    .map((skill) => typeof skill === 'string' ? skill : skill.name)
    .filter(Boolean);
}

function errorMessage(error, fallback) {
  return error?.data?.message || fallback;
}

export default function RecruitmentPipelinePage() {
  const { jobId } = useParams();
  const [page, setPage] = useState(1);
  const [view, setView] = useState('pipeline');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [candidateId, setCandidateId] = useState('');
  const [interviewCandidate, setInterviewCandidate] = useState(null);
  const [offerCandidate, setOfferCandidate] = useState(null);
  const [offer, setOffer] = useState(EMPTY_OFFER);
  const [assessment, setAssessment] = useState(EMPTY_ASSESSMENT);
  const [assessmentReview, setAssessmentReview] = useState({ score: '', feedback: '' });
  const [interviewReviews, setInterviewReviews] = useState({});
  const [note, setNote] = useState('');
  const [actionError, setActionError] = useState('');

  const { data: job } = useGetJobQuery(jobId, { skip: !jobId });
    const { data: analytics } = useGetRecruitmentAnalyticsQuery(jobId, { skip: !jobId });
  const { data, isLoading, isFetching, isError, refetch } = useGetApplicationsForJobQuery(
    { jobId, page, limit: 50 },
    { skip: !jobId }
  );
  const [updateStatus, { isLoading: isUpdating }] = useUpdateApplicationStatusMutation();
  const [matchCandidates, { isLoading: isMatching }] = useMatchCandidatesMutation();
  const [explainCandidateMatch, { isLoading: isExplaining }] = useExplainCandidateMatchMutation();
  const [explanationMap, setExplanationMap] = useState({});
  const [addNote, { isLoading: isAddingNote }] = useAddRecruiterNoteMutation();
  const [assignAssessment, { isLoading: isAssigning }] = useAssignRecruitmentAssessmentMutation();
  const [reviewAssessment, { isLoading: isReviewing }] = useReviewRecruitmentAssessmentMutation();
  const [issueOffer, { isLoading: isOffering }] = useIssueOfferMutation();
  const [updateInterview, { isLoading: isUpdatingInterview }] = useUpdateInterviewFeedbackMutation();

  const applications = data?.items || [];
  const total = data?.meta?.total || applications.length;
  const candidate = applications.find((application) => application._id === candidateId) || null;
  const { data: interviewsResponse } = useGetInterviewsForTargetQuery(
    { targetType: 'Application', targetId: candidateId },
    { skip: !candidateId }
  );
  const interviews = interviewsResponse?.data || [];
  const searchTerm = search.trim().toLowerCase();
  const filtered = applications.filter((application) => {
    const haystack = `${nameOf(application)} ${skillsOf(application).join(' ')} ${application.coverLetter || ''}`.toLowerCase();
    return (statusFilter === 'all' || application.status === statusFilter) && (!searchTerm || haystack.includes(searchTerm));
  });
  const stageCounts = Object.fromEntries(STAGES.map(([status]) => [
    status,
    applications.filter((application) => application.status === status).length,
  ]));
  const counts = analytics?.stages || stageCounts;
  const closedCount = (counts.rejected || 0) + (counts.withdrawn || 0) + (counts.offer_declined || 0);
  const closed = filtered.filter((application) => ['rejected', 'withdrawn', 'offer_declined'].includes(application.status));

  const transition = async (application, status) => {
    setActionError('');
    try {
      await updateStatus({
        applicationId: application._id,
        status,
        expectedStatus: application.status,
        note: 'Updated from recruitment pipeline',
      }).unwrap();
    } catch (error) {
      setActionError(errorMessage(error, 'Candidate stage changed. Refresh the pipeline and retry.'));
      if (error?.status === 409) refetch();
    }
  };

  const runMatching = async () => {
    setActionError('');
    try {
      await matchCandidates({ jobId, applicationIds: filtered.map((application) => application._id) }).unwrap();
    } catch (error) {
      setActionError(errorMessage(error, 'Candidate matching failed. Retry the request.'));
    }
  };

  const runExplain = async (applicationId) => {
    setActionError('');
    try {
      const res = await explainCandidateMatch({ jobId, applicationId }).unwrap();
      if (res?.data) {
        setExplanationMap((prev) => ({ ...prev, [applicationId]: res.data }));
      }
    } catch (error) {
      setActionError(errorMessage(error, 'Could not generate AI match explanation.'));
    }
  };

  const saveNote = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await addNote({ applicationId: candidate._id, text: note }).unwrap();
      setNote('');
    } catch (error) {
      setActionError(errorMessage(error, 'Could not save recruiter note.'));
    }
  };

  const assignTask = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await assignAssessment({
        applicationId: candidate._id,
        ...assessment,
        dueAt: new Date(assessment.dueAt).toISOString(),
        expectedStatus: candidate.status,
      }).unwrap();
      setAssessment(EMPTY_ASSESSMENT);
    } catch (error) {
      setActionError(errorMessage(error, 'Could not assign assessment.'));
    }
  };

  const saveAssessmentReview = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await reviewAssessment({
        applicationId: candidate._id,
        score: Number(assessmentReview.score),
        feedback: assessmentReview.feedback,
      }).unwrap();
      setAssessmentReview({ score: '', feedback: '' });
    } catch (error) {
      setActionError(errorMessage(error, 'Could not save assessment feedback.'));
    }
  };

  const sendOffer = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      await issueOffer({
        applicationId: offerCandidate._id,
        salary: Number(offer.salary),
        joiningDate: new Date(offer.joiningDate).toISOString(),
      }).unwrap();
      setOfferCandidate(null);
      setOffer(EMPTY_OFFER);
    } catch (error) {
      setActionError(errorMessage(error, 'Could not issue the offer.'));
    }
  };

  const completeInterview = async (event, interviewId) => {
    event.preventDefault();
    setActionError('');
    const review = interviewReviews[interviewId] || {};
    try {
      await updateInterview({
        interviewId,
        status: 'completed',
        feedback: review.feedback,
        rating: Number(review.rating),
        recommendation: review.recommendation,
      }).unwrap();
      setInterviewReviews((current) => ({ ...current, [interviewId]: { feedback: '', rating: '', recommendation: 'advance' } }));
    } catch (error) {
      setActionError(errorMessage(error, 'Could not update this interview.'));
    }
  };

  const candidateCard = (application) => (
    <article key={application._id} className="rounded-xl border border-ink-100 bg-paper p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-card">
      <button type="button" onClick={() => setCandidateId(application._id)} className="block w-full text-left">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink-900">{nameOf(application)}</p><p className="mt-0.5 truncate text-xs text-ink-500">{application.studentId?.course || application.studentId?.department || 'Applicant'}</p></div>
          {application.aiRankScore != null && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700"><Sparkles className="mr-1 inline" size={11} />{application.aiRankScore}%</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">{skillsOf(application).slice(0, 3).map((skill) => <span key={skill} className="rounded-full bg-ink-50 px-2 py-0.5 text-[10px] text-ink-600">{skill}</span>)}</div>
        <p className="mt-2 text-[11px] text-ink-400">Applied {new Date(application.createdAt).toLocaleDateString()}</p>
        {application.recruitmentAssessment?.status === 'submitted' && <p className="mt-1 text-[11px] font-medium text-indigo-700">Assessment ready for review</p>}
      </button>
      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-ink-100 pt-2">
        <button type="button" onClick={() => setCandidateId(application._id)} className="text-xs font-medium text-accent-700 hover:underline">Details</button>
        {(NEXT_STAGES[application.status] || []).map(([status, label]) => <button key={status} type="button" disabled={isUpdating} onClick={() => transition(application, status)} className="rounded-full bg-ink-900 px-2.5 py-1 text-[10px] font-medium text-white disabled:opacity-50">{label}</button>)}
        {application.status === 'selected' && <button type="button" onClick={() => setOfferCandidate(application)} className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-medium text-ink-900">Issue offer</button>}
      </div>
    </article>
  );

  return (
    <div className="space-y-5">
      <header className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-teal-800 p-5 text-white shadow-xl sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-teal-100"><BriefcaseBusiness size={13} /> recruitment workspace</p><h1 className="mt-2 font-display text-2xl font-semibold">{job?.title || 'Candidate pipeline'}</h1><p className="mt-1 text-sm text-slate-200">{job?.company?.name || 'Manage applications from screening through joining'}</p></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20" disabled={isMatching || !filtered.length} onClick={runMatching}><Sparkles size={15} />{isMatching ? 'Matching…' : 'Match candidates'}</Button>
            <div className="flex rounded-card border border-white/20 bg-white/10 p-1"><button type="button" onClick={() => setView('pipeline')} aria-label="Kanban view" title="Kanban view" className={`rounded px-2 py-1.5 ${view === 'pipeline' ? 'bg-white text-slate-900' : 'text-white'}`}><BriefcaseBusiness size={15} /></button><button type="button" onClick={() => setView('list')} aria-label="List view" title="List view" className={`rounded px-2 py-1.5 ${view === 'list' ? 'bg-white text-slate-900' : 'text-white'}`}><List size={15} /></button><button type="button" onClick={() => setView('compare')} aria-label="Compare candidates" title="Compare candidates" className={`rounded px-2.5 py-1.5 text-xs font-medium ${view === 'compare' ? 'bg-white text-slate-900' : 'text-white'}`}>Compare</button></div>
          </div>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
        {[
          ['Applications', analytics?.totalApplications ?? total, 'text-ink-900'],
          ['Screening', counts.under_review || 0, 'text-sky-700'],
          ['Shortlisted', counts.shortlisted || 0, 'text-indigo-700'],
          ['Interviews', analytics?.interviews ?? ((counts.interview_scheduled || 0) + (counts.interview_completed || 0)), 'text-violet-700'],
          ['Offers', analytics?.offers ?? ((counts.offered || 0) + (counts.offer_accepted || 0)), 'text-amber-700'],
          ['Placed', analytics?.placed ?? counts.placed ?? 0, 'text-emerald-700'],
          ['Avg. match', analytics?.averageMatchScore == null ? '—' : `${analytics.averageMatchScore}%`, 'text-teal-700'],
          ['Closed', closedCount, 'text-ink-500'],
        ].map(([label, value, color]) => <div key={label} className="rounded-xl border border-ink-100 bg-paper p-3"><p className="text-[11px] text-ink-500">{label}</p><p className={`mt-1 text-2xl font-semibold ${color}`}>{value}</p></div>)}
      </section>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative min-w-0 flex-1 lg:max-w-sm"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search candidates by name or skill" className="w-full rounded-card border border-ink-100 bg-paper py-2 pl-9 pr-3 text-sm outline-none focus:border-ink-500" /></div>
        <div className="flex gap-2 overflow-x-auto pb-1"><button type="button" onClick={() => setStatusFilter('all')} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusFilter === 'all' ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600'}`}>All ({analytics?.totalApplications ?? total})</button>{STAGES.map(([status, label]) => <button key={status} type="button" onClick={() => setStatusFilter(status)} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusFilter === status ? 'bg-ink-900 text-white' : 'bg-ink-100 text-ink-600'}`}>{label} ({counts[status] || 0})</button>)}</div>
      </div>

      {actionError && <p role="alert" className="rounded-card border border-red-200 bg-red-50 p-3 text-sm text-red-700">{actionError} <button type="button" onClick={() => { setActionError(''); refetch(); }} className="ml-2 underline">Refresh</button></p>}
      {isError && <p role="alert" className="rounded-card border border-red-200 bg-red-50 p-3 text-sm text-red-700">Could not load candidates. <button type="button" onClick={refetch} className="underline">Retry</button></p>}
      {isFetching && !isLoading && <p className="text-xs text-ink-400">Updating pipeline…</p>}
      {isLoading && <p className="text-sm text-ink-500">Loading candidates…</p>}

      {!isLoading && view === 'pipeline' && <div className="flex gap-3 overflow-x-auto pb-4">{STAGES.map(([status, label]) => { const rows = filtered.filter((application) => application.status === status); return <section key={status} className="w-[min(84vw,280px)] shrink-0 rounded-xl bg-ink-50 p-2.5 sm:w-64"><header className="mb-2 flex items-center justify-between px-1"><h2 className="text-xs font-semibold text-ink-800">{label}</h2><span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-ink-500">{rows.length}</span></header><div className="max-h-[65vh] space-y-2 overflow-y-auto pr-1">{rows.map(candidateCard)}{!rows.length && <p className="rounded-lg border border-dashed border-ink-200 p-3 text-center text-[11px] text-ink-400">No candidates</p>}</div></section>; })}{closed.length > 0 && <section className="w-64 shrink-0 rounded-xl bg-ink-50 p-2.5"><header className="mb-2 px-1 text-xs font-semibold text-ink-800">Closed ({closed.length})</header><div className="max-h-[65vh] space-y-2 overflow-y-auto">{closed.map(candidateCard)}</div></section>}</div>}

      {!isLoading && view === 'list' && <div className="overflow-hidden rounded-xl border border-ink-100 bg-paper"><div className="hidden grid-cols-[minmax(180px,1.4fr)_minmax(120px,1fr)_90px_120px_160px] gap-3 border-b border-ink-100 px-4 py-2 text-[11px] font-semibold uppercase text-ink-400 md:grid"><span>Candidate</span><span>Skills / education</span><span>Match</span><span>Stage</span><span>Actions</span></div>{filtered.map((application) => <div key={application._id} className="grid gap-2 border-b border-ink-100 px-4 py-3 last:border-0 md:grid-cols-[minmax(180px,1.4fr)_minmax(120px,1fr)_90px_120px_160px] md:items-center md:gap-3"><button type="button" onClick={() => setCandidateId(application._id)} className="text-left text-sm font-medium text-ink-900 hover:underline">{nameOf(application)}<span className="block text-xs font-normal text-ink-500">{application.studentId?.user?.email}</span></button><span className="text-xs text-ink-500">{skillsOf(application).slice(0, 3).join(', ') || application.studentId?.course || '—'}</span><span className="text-xs font-semibold text-emerald-700">{application.aiRankScore == null ? '—' : `${application.aiRankScore}%`}</span><StatusBadge status={application.status} /><div className="flex flex-wrap gap-1"><button type="button" onClick={() => setCandidateId(application._id)} className="text-xs text-accent-700 hover:underline">Details</button>{(NEXT_STAGES[application.status] || []).slice(0, 1).map(([status, label]) => <button key={status} type="button" onClick={() => transition(application, status)} className="rounded-full bg-ink-900 px-2 py-1 text-[10px] text-white">{label}</button>)}</div></div>)}{!filtered.length && <p className="p-5 text-sm text-ink-500">No candidates match these filters.</p>}</div>}

      {!isLoading && view === 'compare' && (
        <ComparisonTable candidates={filtered} onSelectCandidate={(id) => setCandidateId(id)} />
      )}

      {data?.meta?.totalPages > 1 && <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-xs text-ink-500"><span>Page {page} of {data.meta.totalPages}</span><div className="flex gap-2"><Button variant="outline" disabled={page <= 1 || isFetching} onClick={() => setPage((value) => value - 1)}><ChevronLeft size={14} /> Previous</Button><Button variant="outline" disabled={page >= data.meta.totalPages || isFetching} onClick={() => setPage((value) => value + 1)}>Next <ChevronRight size={14} /></Button></div></div>}

      <Modal open={!!candidate} onClose={() => setCandidateId('')} title="Candidate detail">
        {candidate && <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
          <section className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h2 className="font-display text-xl font-semibold text-ink-900">{nameOf(candidate)}</h2><p className="mt-1 text-sm text-ink-500">{candidate.studentId?.user?.email} · {candidate.studentId?.course || candidate.studentId?.department || 'Education unavailable'}</p><p className="mt-1 text-xs text-ink-400">Applied {new Date(candidate.createdAt).toLocaleString()}</p></div><StatusBadge status={candidate.status} /></section>

          <section className="grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-ink-100 p-3"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-xs font-semibold uppercase text-ink-500">Match evidence</h3><button type="button" disabled={isExplaining} onClick={() => runExplain(candidate._id)} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"><Sparkles size={11} /> {isExplaining ? 'Explaining…' : 'Explain AI Match'}</button></div>{candidate.aiRankDetails ? <><p className="text-2xl font-semibold text-emerald-700">{candidate.aiRankScore}%</p><ul className="mt-2 space-y-1 text-xs text-ink-600">{(candidate.aiRankDetails.explanation || []).map((item) => <li key={item}>• {item}</li>)}</ul><p className="mt-2 text-xs text-ink-500">Matched: {candidate.aiRankDetails.matchedSkills?.join(', ') || 'none'} · Missing: {candidate.aiRankDetails.missingSkills?.join(', ') || 'none'}</p></> : <p className="text-xs text-ink-500">Run matching or click Explain AI Match to calculate job-relevant evidence.</p>}</div><div className="rounded-lg border border-ink-100 p-3"><h3 className="mb-2 text-xs font-semibold uppercase text-ink-500">Profile evidence</h3><p className="text-xs text-ink-700">Skills: {skillsOf(candidate).join(', ') || 'Not provided'}</p><p className="mt-2 text-xs text-ink-700">Experience: {(candidate.studentId?.experience || []).map((item) => item.title).join(', ') || 'Not provided'}</p><p className="mt-2 text-xs text-ink-700">Education: {(candidate.studentId?.education || []).map((item) => `${item.fieldOfStudy || item.level} · ${item.institution}`).join('; ') || candidate.studentId?.course || 'Not provided'}</p>{(candidate.resumeSnapshotUrl || candidate.studentId?.resume?.url) && <a className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent-700 underline" href={candidate.resumeSnapshotUrl || candidate.studentId.resume.url} target="_blank" rel="noreferrer"><FileText size={13} /> Open submitted résumé</a>}</div></section>

          {explanationMap[candidate._id] && (
            <section className="space-y-3">
              <MatchScoreCard explanation={explanationMap[candidate._id]} />
              <EvidenceList explanation={explanationMap[candidate._id]} />
            </section>
          )}

          {candidate.coverLetter && <section className="rounded-lg border border-ink-100 p-3"><h3 className="mb-2 text-xs font-semibold uppercase text-ink-500">Application response</h3><p className="whitespace-pre-wrap text-sm text-ink-700">{candidate.coverLetter}</p></section>}

          <section className="rounded-lg border border-ink-100 p-3"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-ink-900">Recruiter notes</h3><MessageSquare size={15} className="text-ink-400" /></div><form onSubmit={saveNote} className="flex flex-col gap-2 sm:flex-row"><input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add an internal note" maxLength={3000} required className="min-w-0 flex-1 rounded-card border border-ink-100 px-3 py-2 text-sm" /><Button type="submit" variant="outline" disabled={isAddingNote || !note.trim()}><Plus size={14} /> Note</Button></form><div className="mt-3 space-y-2">{(candidate.recruiterNotes || []).slice().reverse().map((entry) => <div key={entry._id || entry.createdAt} className="border-l-2 border-amber-300 pl-3"><p className="text-sm text-ink-700">{entry.text}</p><p className="mt-1 text-[10px] text-ink-400">{entry.author?.firstName} {entry.author?.lastName} · {new Date(entry.createdAt).toLocaleString()}</p></div>)}{!candidate.recruiterNotes?.length && <p className="text-xs text-ink-400">No internal notes yet.</p>}</div></section>

          <section className="rounded-lg border border-ink-100 p-3"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-ink-900">Assessment</h3><ClipboardCheck size={15} className="text-ink-400" /></div>{candidate.recruitmentAssessment?.status && candidate.recruitmentAssessment.status !== 'not_assigned' && <div className="mb-3 rounded bg-ink-50 p-3 text-xs"><div className="flex justify-between gap-2"><strong>{candidate.recruitmentAssessment.title}</strong><StatusBadge status={candidate.recruitmentAssessment.status} /></div><p className="mt-1 text-ink-600">Due {new Date(candidate.recruitmentAssessment.dueAt).toLocaleString()}</p><p className="mt-1 whitespace-pre-wrap text-ink-700">{candidate.recruitmentAssessment.instructions}</p>{candidate.recruitmentAssessment.submissionUrl && <a href={candidate.recruitmentAssessment.submissionUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-accent-700 underline">Open candidate submission</a>}{candidate.recruitmentAssessment.submissionText && <p className="mt-2 whitespace-pre-wrap">{candidate.recruitmentAssessment.submissionText}</p>}{candidate.recruitmentAssessment.feedback && <p className="mt-2">Score {candidate.recruitmentAssessment.score}% · {candidate.recruitmentAssessment.feedback}</p>}</div>}{['shortlisted', 'assessment_pending'].includes(candidate.status) && <form onSubmit={assignTask} className="grid gap-2 sm:grid-cols-2"><input value={assessment.title} onChange={(event) => setAssessment((value) => ({ ...value, title: event.target.value }))} placeholder="Assessment title" required className="rounded-card border border-ink-100 px-3 py-2 text-sm" /><input type="datetime-local" min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} value={assessment.dueAt} onChange={(event) => setAssessment((value) => ({ ...value, dueAt: event.target.value }))} required className="rounded-card border border-ink-100 px-3 py-2 text-sm" /><textarea value={assessment.instructions} onChange={(event) => setAssessment((value) => ({ ...value, instructions: event.target.value }))} placeholder="Instructions / task brief" rows={3} required className="rounded-card border border-ink-100 px-3 py-2 text-sm sm:col-span-2" /><Button type="submit" variant="outline" disabled={isAssigning}><Plus size={14} />{isAssigning ? 'Assigning…' : 'Assign assessment'}</Button></form>}{candidate.recruitmentAssessment?.status === 'submitted' && <form onSubmit={saveAssessmentReview} className="mt-3 grid gap-2 sm:grid-cols-[120px_1fr_auto]"><input type="number" min="0" max="100" value={assessmentReview.score} onChange={(event) => setAssessmentReview((value) => ({ ...value, score: event.target.value }))} placeholder="Score %" required className="rounded-card border border-ink-100 px-3 py-2 text-sm" /><input value={assessmentReview.feedback} onChange={(event) => setAssessmentReview((value) => ({ ...value, feedback: event.target.value }))} placeholder="Feedback" required className="rounded-card border border-ink-100 px-3 py-2 text-sm" /><Button type="submit" variant="accent" disabled={isReviewing}>Save review</Button></form>}</section>

          <section className="rounded-lg border border-ink-100 p-3"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-ink-900">Interview rounds</h3><CalendarDays size={15} className="text-ink-400" /></div><div className="space-y-2">{interviews.map((interview) => <div key={interview._id} className="rounded-lg bg-ink-50 p-3"><div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-medium capitalize">{interview.round} · {interview.mode}</p><p className="text-xs text-ink-500">{new Date(interview.scheduledAt).toLocaleString()} · {interview.durationMinutes} min</p>{interview.link && <a href={interview.link} target="_blank" rel="noreferrer" className="text-xs text-accent-700 underline">Meeting link</a>}</div><StatusBadge status={interview.status} /></div>{interview.status === 'scheduled' && <form onSubmit={(event) => completeInterview(event, interview._id)} className="mt-3 grid gap-2 sm:grid-cols-[110px_130px_1fr_auto]"><select value={interviewReviews[interview._id]?.rating || ''} onChange={(event) => setInterviewReviews((current) => ({ ...current, [interview._id]: { ...current[interview._id], rating: event.target.value } }))} required className="rounded-card border border-ink-100 px-2 py-2 text-xs"><option value="">Rating</option>{[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating} / 5</option>)}</select><select value={interviewReviews[interview._id]?.recommendation || 'advance'} onChange={(event) => setInterviewReviews((current) => ({ ...current, [interview._id]: { ...current[interview._id], recommendation: event.target.value } }))} className="rounded-card border border-ink-100 px-2 py-2 text-xs"><option value="advance">Advance</option><option value="hold">Hold</option><option value="reject">Reject</option></select><input value={interviewReviews[interview._id]?.feedback || ''} onChange={(event) => setInterviewReviews((current) => ({ ...current, [interview._id]: { ...current[interview._id], feedback: event.target.value } }))} placeholder="Interviewer feedback" required className="rounded-card border border-ink-100 px-3 py-2 text-xs" /><Button type="submit" variant="outline" disabled={isUpdatingInterview}><Check size={13} /> Complete round</Button></form>}{interview.feedback && <p className="mt-2 text-xs text-ink-600">{interview.rating}/5 · {interview.feedback}</p>}</div>)}{!interviews.length && <p className="text-xs text-ink-400">No interviews scheduled.</p>}</div>{['shortlisted', 'assessment_completed', 'interview_completed'].includes(candidate.status) && <Button variant="outline" className="mt-3" onClick={() => { setInterviewCandidate(candidate); setCandidateId(''); }}><CalendarDays size={14} /> Schedule round</Button>}</section>

          <section className="rounded-lg border border-ink-100 p-3"><h3 className="mb-3 text-sm font-semibold text-ink-900">Application activity</h3><ol className="space-y-2">{(candidate.statusHistory || []).slice().reverse().map((event, index) => <li key={`${event.status}-${event.changedAt}-${index}`} className="flex gap-2 text-xs"><span className="mt-1 size-2 shrink-0 rounded-full bg-teal-500" /><div><p className="font-medium capitalize text-ink-800">{event.status.replaceAll('_', ' ')}</p><p className="text-ink-400">{new Date(event.changedAt).toLocaleString()} {event.note && `· ${event.note}`}</p></div></li>)}</ol></section>

          <section className="flex flex-wrap gap-2 border-t border-ink-100 pt-3">{(NEXT_STAGES[candidate.status] || []).map(([status, label]) => <Button key={status} variant="outline" disabled={isUpdating} onClick={() => transition(candidate, status)}>{label} <ArrowRight size={13} /></Button>)}{candidate.status === 'selected' && <Button variant="accent" onClick={() => { setOfferCandidate(candidate); setCandidateId(''); }}>Issue offer</Button>}</section>
        </div>}
      </Modal>

      <Modal open={!!interviewCandidate} onClose={() => setInterviewCandidate(null)} title="Schedule interview round">{interviewCandidate && <div className="mb-3 text-sm font-medium">{nameOf(interviewCandidate)}<InterviewScheduler targetType="Application" targetId={interviewCandidate._id} onScheduled={() => setInterviewCandidate(null)} /></div>}</Modal>
      <Modal open={!!offerCandidate} onClose={() => setOfferCandidate(null)} title="Issue offer"><form onSubmit={sendOffer} className="space-y-4"><label className="block text-xs text-ink-500">Annual salary (INR)<input type="number" min="0" value={offer.salary} onChange={(event) => setOffer((value) => ({ ...value, salary: event.target.value }))} required className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label><label className="block text-xs text-ink-500">Joining date<input type="date" min={new Date().toISOString().slice(0, 10)} value={offer.joiningDate} onChange={(event) => setOffer((value) => ({ ...value, joiningDate: event.target.value }))} required className="mt-1 w-full rounded-card border border-ink-100 px-3 py-2 text-sm" /></label><Button type="submit" variant="accent" className="w-full" disabled={isOffering}>{isOffering ? 'Issuing…' : 'Issue offer'}</Button></form></Modal>
    </div>
  );
}