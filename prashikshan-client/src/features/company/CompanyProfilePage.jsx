import { useState } from 'react';
import {
  useGetMyCompanyQuery,
  useUpdateCompanyProfileMutation,
  useSubmitCompanyVerificationMutation,
} from './companyApi';
import CompanyForm from '../../components/company/CompanyForm';
import Toast from '../../components/Toast';

export default function CompanyProfilePage() {
  const { data: res, isLoading } = useGetMyCompanyQuery();
  const company = res?.data;
  const [updateProfile, { isLoading: saving }] = useUpdateCompanyProfileMutation();
  const [submitVerification, { isLoading: verifying }] = useSubmitCompanyVerificationMutation();
  const [toast, setToast] = useState(null);

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />;
  }

  if (!company) {
    return (
      <div className="rounded-2xl border border-ink-200 bg-white p-8 text-center dark:border-ink-800 dark:bg-ink-900">
        <p className="text-sm text-ink-500">No company profile linked to your account yet.</p>
      </div>
    );
  }

  const handleSave = async (payload) => {
    try {
      await updateProfile({ id: company._id, ...payload }).unwrap();
      setToast({ message: 'Company profile updated', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not update profile', type: 'error' });
    }
  };

  const handleVerify = async (payload) => {
    try {
      await submitVerification({ id: company._id, ...payload }).unwrap();
      setToast({ message: 'Verification documents submitted for review', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Verification submission failed', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Company Profile & Verification</h1>
        <p className="mt-1 text-sm text-ink-500">
          Manage your employer branding, culture overview, and official business verification status.
        </p>
      </div>
      <CompanyForm
        company={company}
        onSave={handleSave}
        onVerify={handleVerify}
        saving={saving}
        verifying={verifying}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
