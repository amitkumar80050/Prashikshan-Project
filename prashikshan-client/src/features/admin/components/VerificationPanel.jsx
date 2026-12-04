import { useState } from 'react';
import {
  School,
  Building2,
  UserCheck,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Search,
  ExternalLink,
  MapPin,
  Mail,
  Phone,
  X,
  FileCheck,
} from 'lucide-react';

export default function VerificationPanel({
  colleges = [],
  companies = [],
  mentors = [],
  trainers = [],
  onVerifyCollege,
  onVerifyCompany,
  onReviewMentor,
  onVerifyTrainer,
  isLoading = false,
}) {
  const [activeTab, setActiveTab] = useState('colleges');
  const [search, setSearch] = useState('');
  const [rejectModal, setRejectModal] = useState({ open: false, type: null, id: null, title: '' });
  const [rejectReason, setRejectReason] = useState('');

  const tabs = [
    { key: 'colleges', label: 'Colleges', icon: School, count: colleges.length },
    { key: 'companies', label: 'Companies', icon: Building2, count: companies.length },
    { key: 'mentors', label: 'Mentors', icon: UserCheck, count: mentors.length },
    { key: 'trainers', label: 'Trainers', icon: GraduationCap, count: trainers.length },
  ];

  const handleOpenReject = (type, id, title) => {
    setRejectModal({ open: true, type, id, title });
    setRejectReason('');
  };

  const handleConfirmReject = () => {
    const { type, id } = rejectModal;
    if (type === 'college') onVerifyCollege({ collegeId: id, decision: 'rejected' });
    if (type === 'company') onVerifyCompany({ companyId: id, decision: 'rejected' });
    if (type === 'mentor') onReviewMentor({ userId: id, decision: 'rejected', reason: rejectReason || 'Profile does not meet platform criteria' });
    if (type === 'trainer') onVerifyTrainer({ trainerId: id, decision: 'rejected' });
    setRejectModal({ open: false, type: null, id: null, title: '' });
  };

  const filterList = (items, fields) => {
    if (!search.trim()) return items;
    const term = search.toLowerCase();
    return items.filter((item) =>
      fields.some((f) => {
        const val = f.split('.').reduce((acc, part) => acc && acc[part], item);
        return val && String(val).toLowerCase().includes(term);
      })
    );
  };

  const filteredColleges = filterList(colleges, ['name', 'code', 'address.city']);
  const filteredCompanies = filterList(companies, ['name', 'registrationNumber', 'industry']);
  const filteredMentors = filterList(mentors, ['firstName', 'lastName', 'email']);
  const filteredTrainers = filterList(trainers, ['institute.name', 'user.firstName', 'user.email']);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-3 dark:border-ink-800">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  setSearch('');
                }}
                className={`inline-flex items-center gap-2 rounded-card px-3.5 py-2 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-accent-600 text-white shadow-sm'
                    : 'bg-ink-50 text-ink-600 hover:bg-ink-100 dark:bg-ink-800 dark:text-ink-300 dark:hover:bg-ink-700'
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={`ml-1 rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      isActive ? 'bg-white text-accent-700' : 'bg-accent-100 text-accent-800 dark:bg-accent-950 dark:text-accent-300'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            placeholder={`Filter pending ${activeTab}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-card border border-ink-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          />
        </div>
      </div>

      {/* Queue Content */}
      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
        </div>
      ) : (
        <div>
          {/* Colleges Tab */}
          {activeTab === 'colleges' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredColleges.map((col) => (
                <div
                  key={col._id}
                  className="flex flex-col justify-between rounded-card border border-ink-100 bg-white p-5 shadow-card transition-all hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-ink-900 dark:text-white">{col.name}</h4>
                        <p className="text-xs text-ink-500 font-mono">Code: {col.code} · Type: {col.type || 'Institutional'}</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900">
                        Pending Verification
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-ink-600 dark:text-ink-400">
                      {col.address?.city && (
                        <p className="flex items-center gap-1.5">
                          <MapPin size={12} className="text-ink-400" />
                          <span>{col.address.city}, {col.address.state || 'India'}</span>
                        </p>
                      )}
                      {col.contact?.email && (
                        <p className="flex items-center gap-1.5">
                          <Mail size={12} className="text-ink-400" />
                          <span>{col.contact.email}</span>
                        </p>
                      )}
                      {col.affiliation && <p className="text-ink-500">Affiliation: {col.affiliation}</p>}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                    <button
                      type="button"
                      onClick={() => handleOpenReject('college', col._id, col.name)}
                      className="inline-flex items-center gap-1 rounded-card border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <XCircle size={14} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerifyCollege({ collegeId: col._id, decision: 'approved' })}
                      className="inline-flex items-center gap-1 rounded-card bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve College</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredColleges.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-ink-400">
                  No colleges pending verification.
                </div>
              )}
            </div>
          )}

          {/* Companies Tab */}
          {activeTab === 'companies' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredCompanies.map((comp) => (
                <div
                  key={comp._id}
                  className="flex flex-col justify-between rounded-card border border-ink-100 bg-white p-5 shadow-card transition-all hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-ink-900 dark:text-white">{comp.name}</h4>
                        <p className="text-xs text-ink-500 font-mono">Reg: {comp.registrationNumber}</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900">
                        Pending Verification
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-ink-600 dark:text-ink-400">
                      <p>Industry: <span className="font-medium text-ink-800 dark:text-ink-200">{comp.industry || 'Technology'}</span></p>
                      <p>Size: <span className="capitalize">{comp.size || 'Small'}</span> enterprise</p>
                      {comp.website && (
                        <p className="flex items-center gap-1 text-accent-600 dark:text-accent-400">
                          <ExternalLink size={12} />
                          <span>{comp.website}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                    <button
                      type="button"
                      onClick={() => handleOpenReject('company', comp._id, comp.name)}
                      className="inline-flex items-center gap-1 rounded-card border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <XCircle size={14} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerifyCompany({ companyId: comp._id, decision: 'approved' })}
                      className="inline-flex items-center gap-1 rounded-card bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve Company</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredCompanies.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-ink-400">
                  No companies pending verification.
                </div>
              )}
            </div>
          )}

          {/* Mentors Tab */}
          {activeTab === 'mentors' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredMentors.map((mentor) => (
                <div
                  key={mentor._id}
                  className="flex flex-col justify-between rounded-card border border-ink-100 bg-white p-5 shadow-card transition-all hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-ink-900 dark:text-white">
                          {mentor.firstName} {mentor.lastName || ''}
                        </h4>
                        <p className="text-xs text-ink-500">{mentor.email}</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900">
                        Pending Review
                      </span>
                    </div>

                    {mentor.profile?.bio && (
                      <p className="line-clamp-2 text-xs text-ink-600 dark:text-ink-400">
                        {mentor.profile.bio}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                    <button
                      type="button"
                      onClick={() => handleOpenReject('mentor', mentor._id, `${mentor.firstName} ${mentor.lastName}`)}
                      className="inline-flex items-center gap-1 rounded-card border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <XCircle size={14} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewMentor({ userId: mentor._id, decision: 'approved' })}
                      className="inline-flex items-center gap-1 rounded-card bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve Mentor</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredMentors.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-ink-400">
                  No mentors pending review.
                </div>
              )}
            </div>
          )}

          {/* Trainers Tab */}
          {activeTab === 'trainers' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredTrainers.map((tr) => (
                <div
                  key={tr._id}
                  className="flex flex-col justify-between rounded-card border border-ink-100 bg-white p-5 shadow-card transition-all hover:border-ink-200 dark:border-ink-800 dark:bg-ink-900"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-ink-900 dark:text-white">
                          {tr.user ? `${tr.user.firstName} ${tr.user.lastName}` : tr.institute?.name || 'Technical Trainer'}
                        </h4>
                        <p className="text-xs text-ink-500">{tr.user?.email || tr.institute?.email}</p>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900">
                        Pending Verification
                      </span>
                    </div>

                    {tr.expertise && tr.expertise.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {tr.expertise.map((exp, i) => (
                          <span
                            key={i}
                            className="rounded-card bg-ink-100 px-2 py-0.5 text-[10px] font-medium text-ink-700 dark:bg-ink-800 dark:text-ink-300"
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                    <button
                      type="button"
                      onClick={() => handleOpenReject('trainer', tr._id, tr.institute?.name || 'Trainer')}
                      className="inline-flex items-center gap-1 rounded-card border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950"
                    >
                      <XCircle size={14} />
                      <span>Reject</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onVerifyTrainer({ trainerId: tr._id, decision: 'approved' })}
                      className="inline-flex items-center gap-1 rounded-card bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve Trainer</span>
                    </button>
                  </div>
                </div>
              ))}
              {filteredTrainers.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-ink-400">
                  No trainers pending verification.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-card border border-ink-100 bg-white p-6 shadow-2xl dark:border-ink-800 dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h3 className="font-semibold text-ink-900 dark:text-white">
                Reject Verification: {rejectModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModal({ open: false, type: null, id: null, title: '' })}
                className="text-ink-400 hover:text-ink-600 dark:hover:text-ink-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="my-4 space-y-2">
              <label className="block text-xs font-medium text-ink-700 dark:text-ink-300">
                Reason for Rejection (Attributable in Audit & Notified to Applicant)
              </label>
              <textarea
                rows={3}
                placeholder="Explain the specific documentation or eligibility issue..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-card border border-ink-200 bg-white p-2.5 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModal({ open: false, type: null, id: null, title: '' })}
                className="rounded-card border border-ink-200 px-4 py-2 text-xs font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:text-ink-300 dark:hover:bg-ink-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="rounded-card bg-rose-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-rose-700"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
