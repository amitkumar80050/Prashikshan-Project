import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  PlusCircle,
  Search,
  Filter,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronLeft,
  Users,
  Eye,
  FileText,
  AlertCircle,
} from 'lucide-react';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import ReferralCard from './components/ReferralCard';
import ReferralFormModal from './components/ReferralFormModal';
import {
  useGetAlumniReferralsQuery,
  useGetMyReferralRequestsQuery,
  useGetMyReferralPostingsQuery,
  useGetReferralApplicantsQuery,
  useUpdateReferralApplicantStatusMutation,
} from './alumniApi';

export default function AlumniReferralsPage() {
  const { user } = useSelector((state) => state.auth);

  // Active view tab
  const [activeTab, setActiveTab] = useState('browse'); // 'browse' | 'my-requests' | 'my-postings'
  const [search, setSearch] = useState('');
  const [employmentType, setEmploymentType] = useState('');

  // Modals
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [selectedReferralForApplicants, setSelectedReferralForApplicants] = useState(null);

  // Queries
  const { data: referralsData, isLoading: isReferralsLoading, refetch: refetchReferrals } =
    useGetAlumniReferralsQuery({
      search: search || undefined,
      employmentType: employmentType || undefined,
    });

  const { data: myRequestsData, refetch: refetchMyRequests } = useGetMyReferralRequestsQuery(
    undefined,
    { skip: activeTab !== 'my-requests' }
  );

  const { data: myPostingsData, refetch: refetchMyPostings } = useGetMyReferralPostingsQuery(
    undefined,
    { skip: activeTab !== 'my-postings' }
  );

  const referrals = referralsData?.referrals || [];
  const myRequests = myRequestsData?.data || [];
  const myPostings = myPostingsData?.data || [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-16">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Alumni Network
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-950 via-slate-900 to-accent-950 p-6 text-white shadow-card dark:border-indigo-900/40 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full bg-accent-500/20 px-3 py-1 text-xs font-bold text-accent-300">
                <Sparkles size={13} /> Exclusive Alumni Gateway
              </span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                Direct Candidate Referrals
              </span>
            </div>

            <h1 className="font-display text-2xl font-black text-white sm:text-3xl">
              Alumni Job & Internship Referrals
            </h1>
            <p className="text-xs text-ink-300 max-w-xl leading-relaxed">
              Skip cold applications. Verified alumni working at Google, Microsoft, Stripe, and top tech firms actively refer promising Prashikshan students.
            </p>
          </div>

          <Button
            variant="accent"
            size="md"
            onClick={() => setPostModalOpen(true)}
            className="text-xs flex items-center gap-1.5 bg-accent-600 hover:bg-accent-700 shadow-md"
          >
            <PlusCircle size={15} /> Post a Job Referral
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-ink-200 dark:border-ink-800">
        <div className="flex gap-8">
          {[
            { id: 'browse', label: `Browse Referrals (${referrals.length})` },
            { id: 'my-requests', label: `My Submitted Requests (${myRequests.length})` },
            { id: 'my-postings', label: `My Referral Postings (${myPostings.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 font-display text-sm font-semibold transition border-b-2 ${
                activeTab === tab.id
                  ? 'border-accent-600 text-accent-600 dark:border-accent-400 dark:text-accent-400'
                  : 'border-transparent text-ink-500 hover:text-ink-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: BROWSE ALL REFERRALS */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          {/* Search & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by job title, company, or skills..."
                className="w-full rounded-2xl border border-ink-200 bg-paper py-2.5 pl-10 pr-4 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="rounded-2xl border border-ink-200 bg-paper px-3.5 py-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              >
                <option value="">All Job Types</option>
                <option value="full_time">Full Time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
              </select>
            </div>
          </div>

          {isReferralsLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800"
                />
              ))}
            </div>
          ) : referrals.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <Briefcase size={44} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No Active Referrals Found
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Alumni from top companies post new referral opportunities frequently.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {referrals.map((referral) => (
                <ReferralCard
                  key={referral._id}
                  referral={referral}
                  currentUser={user}
                  onApplySuccess={() => {
                    refetchReferrals();
                    refetchMyRequests();
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY SUBMITTED REQUESTS */}
      {activeTab === 'my-requests' && (
        <div className="space-y-4">
          {myRequests.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <Clock size={40} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                No Referral Applications Yet
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Browse through active openings and request a referral from verified alumni.
              </p>
              <Button
                variant="accent"
                size="sm"
                onClick={() => setActiveTab('browse')}
                className="mt-4 text-xs"
              >
                Explore Referral Openings
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {myRequests.map((req) => {
                const referral = req.referral || {};
                const alumni = referral.alumni || {};

                return (
                  <div
                    key={req._id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            req.status === 'referred'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : req.status === 'reviewed'
                              ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                              : req.status === 'rejected'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {req.status}
                        </span>
                        <span className="text-xs text-ink-400">
                          Applied {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                        {referral.jobTitle}
                      </h3>
                      <p className="text-xs font-semibold text-accent-600 dark:text-accent-400">
                        {referral.companyName} • Referred by {alumni.firstName} {alumni.lastName}
                      </p>

                      {req.feedback && (
                        <div className="mt-2 rounded-xl bg-ink-50 p-3 text-xs text-ink-700 dark:bg-ink-800/60 dark:text-ink-200">
                          <span className="font-bold">Alumni Feedback: </span>
                          {req.feedback}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {req.resumeUrl && (
                        <a
                          href={req.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
                        >
                          <FileText size={13} /> View Resume
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY POSTINGS (ALUMNI OWNER) */}
      {activeTab === 'my-postings' && (
        <div className="space-y-4">
          {myPostings.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-200 p-16 text-center dark:border-ink-800">
              <Sparkles size={40} className="mx-auto text-ink-300" />
              <h3 className="mt-3 font-display text-base font-bold text-ink-900 dark:text-white">
                You Have Not Posted Any Referrals
              </h3>
              <p className="mt-1 text-xs text-ink-500">
                Help aspiring students from your college get placed at your organization.
              </p>
              <Button
                variant="accent"
                size="sm"
                onClick={() => setPostModalOpen(true)}
                className="mt-4 text-xs"
              >
                Post Your First Referral
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {myPostings.map((posting) => (
                <div
                  key={posting._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800"
                >
                  <div>
                    <span className="rounded-full bg-accent-100 px-2.5 py-0.5 text-[10px] font-bold text-accent-800 dark:bg-accent-950 dark:text-accent-300">
                      {posting.employmentType?.toUpperCase()}
                    </span>
                    <h3 className="mt-1.5 font-display text-base font-bold text-ink-900 dark:text-white">
                      {posting.jobTitle}
                    </h3>
                    <p className="text-xs text-ink-500">
                      {posting.companyName} • {posting.location}
                    </p>
                    <p className="text-xs font-bold text-accent-600 dark:text-accent-400 mt-1">
                      {posting.referralsCount} of {posting.referralLimit} Referral Slots Filled
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setSelectedReferralForApplicants(posting)}
                      className="text-xs flex items-center gap-1.5"
                    >
                      <Users size={14} /> Review Applicants ({posting.referralsCount})
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: Post Referral */}
      <ReferralFormModal
        open={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        defaultCompany=""
        onSuccess={() => {
          setPostModalOpen(false);
          refetchReferrals();
          refetchMyPostings();
        }}
      />

      {/* MODAL: Review Applicants (Alumni View) */}
      {selectedReferralForApplicants && (
        <ApplicantsReviewModal
          open={Boolean(selectedReferralForApplicants)}
          onClose={() => setSelectedReferralForApplicants(null)}
          referral={selectedReferralForApplicants}
        />
      )}
    </div>
  );
}

// Subcomponent: Applicants Review Modal for Alumni
function ApplicantsReviewModal({ open, onClose, referral }) {
  const { data: applicantsData, isLoading, refetch } = useGetReferralApplicantsQuery(
    referral._id,
    { skip: !open }
  );

  const [updateStatus, { isLoading: isUpdating }] = useUpdateReferralApplicantStatusMutation();
  const applicants = applicantsData?.data || [];

  const handleStatusChange = async (requestId, status) => {
    const feedback = prompt(
      status === 'referred'
        ? 'Add an optional note to the student (e.g. "Submitted to internal portal"): '
        : 'Add feedback for candidate: '
    );
    try {
      await updateStatus({
        requestId,
        status,
        feedback: feedback || undefined,
      }).unwrap();
      refetch();
    } catch (err) {
      alert(err.data?.message || 'Failed to update status');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Applicants for ${referral.jobTitle} (${applicants.length})`}
    >
      <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
        {isLoading ? (
          <p className="py-8 text-center text-xs text-ink-400">Loading candidate applications...</p>
        ) : applicants.length === 0 ? (
          <p className="py-8 text-center text-xs text-ink-400">
            No student applications received yet for this opening.
          </p>
        ) : (
          applicants.map((app) => (
            <div
              key={app._id}
              className="rounded-2xl border border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/40 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white">
                    {app.fullName}
                  </h4>
                  <p className="text-[11px] text-ink-500">
                    {app.email} {app.phone ? `• ${app.phone}` : ''}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    app.status === 'referred'
                      ? 'bg-emerald-100 text-emerald-800'
                      : app.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {app.status}
                </span>
              </div>

              {app.coverNote && (
                <p className="text-xs text-ink-600 dark:text-ink-300 italic bg-paper p-2.5 rounded-xl border border-ink-100 dark:border-ink-800">
                  "{app.coverNote}"
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-ink-100 dark:border-ink-800">
                <div className="flex gap-2">
                  {app.resumeUrl && (
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-accent-600 hover:underline"
                    >
                      <FileText size={12} /> View Resume
                    </a>
                  )}
                  {app.portfolioUrl && (
                    <a
                      href={app.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-ink-600 hover:underline"
                    >
                      <ExternalLink size={12} /> Portfolio
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleStatusChange(app._id, 'rejected')}
                    className="text-[10px] text-red-600 hover:bg-red-50"
                  >
                    Decline
                  </Button>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => handleStatusChange(app._id, 'referred')}
                    className="text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Mark Referred
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}
