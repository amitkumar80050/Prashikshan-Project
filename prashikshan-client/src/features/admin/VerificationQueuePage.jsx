import { useState } from 'react';
import {
  useGetPendingCollegesQuery,
  useVerifyCollegeMutation,
  useGetPendingCompaniesQuery,
  useVerifyCompanyMutation,
  useGetPendingMentorsQuery,
  useApproveMentorMutation,
} from './adminApi';
import Button from '../../components/Button';

const TABS = ['Colleges', 'Companies', 'Mentors'];

export default function VerificationQueuePage() {
  const [activeTab, setActiveTab] = useState('Colleges');

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Verification Queue</h1>

      <div className="mb-6 flex gap-1 border-b border-ink-100">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === tab ? 'border-b-2 border-ink-900 text-ink-900' : 'text-ink-500'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Colleges' && <CollegeQueue />}
      {activeTab === 'Companies' && <CompanyQueue />}
      {activeTab === 'Mentors' && <MentorQueue />}
    </div>
  );
}

function CollegeQueue() {
  const { data: colleges = [], isLoading } = useGetPendingCollegesQuery();
  const [verifyCollege] = useVerifyCollegeMutation();

  if (isLoading) return <p className="text-ink-500">Loading…</p>;

  return (
    <div className="space-y-3">
      {colleges.map((college) => (
        <div key={college._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
          <div>
            <p className="font-medium text-ink-900">{college.name}</p>
            <p className="text-sm text-ink-500">{college.code} · {college.address?.city || 'Location unavailable'}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="accent" onClick={() => verifyCollege({ collegeId: college._id, verificationStatus: 'verified' })}>
              Approve
            </Button>
          </div>
        </div>
      ))}
      {colleges.length === 0 && <p className="text-ink-500">No pending colleges.</p>}
    </div>
  );
}

function CompanyQueue() {
  const { data: companies = [], isLoading } = useGetPendingCompaniesQuery();
  const [verifyCompany] = useVerifyCompanyMutation();

  if (isLoading) return <p className="text-ink-500">Loading…</p>;

  return (
    <div className="space-y-3">
      {companies.map((company) => (
        <div key={company._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
          <div>
            <p className="font-medium text-ink-900">{company.name}</p>
            <p className="text-sm text-ink-500">{company.industry} · {company.size}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="accent" onClick={() => verifyCompany({ companyId: company._id, verificationStatus: 'verified' })}>
              Approve
            </Button>
          </div>
        </div>
      ))}
      {companies.length === 0 && <p className="text-ink-500">No pending companies.</p>}
    </div>
  );
}

function MentorQueue() {
  const { data: mentors = [], isLoading } = useGetPendingMentorsQuery();
  const [approveMentor] = useApproveMentorMutation();

  if (isLoading) return <p className="text-ink-500">Loading…</p>;

  return (
    <div className="space-y-3">
      {mentors.map((user) => (
        <div key={user._id} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
          <div>
            <p className="font-medium text-ink-900">{user.firstName} {user.lastName || ''}</p>
            <p className="text-sm text-ink-500">{user.email}</p>
          </div>
          <Button variant="accent" onClick={() => approveMentor(user._id)}>
            Approve
          </Button>
        </div>
      ))}
      {mentors.length === 0 && <p className="text-ink-500">No pending mentors.</p>}
    </div>
  );
}