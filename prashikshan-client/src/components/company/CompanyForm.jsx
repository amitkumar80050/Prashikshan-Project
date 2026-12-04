import { useState } from 'react';
import { Building2, CheckCircle2, FileCheck2, ShieldAlert } from 'lucide-react';

export default function CompanyForm({ company, onSave, onVerify, saving = false, verifying = false }) {
  const [form, setForm] = useState({
    name: company?.name || '',
    industry: company?.industry || '',
    size: company?.size || 'medium',
    website: company?.website || '',
    logoUrl: company?.logoUrl || '',
    description: company?.description || '',
    cultureOverview: company?.cultureOverview || '',
    city: company?.headquarters?.city || '',
    country: company?.headquarters?.country || 'India',
    linkedin: company?.socialLinks?.linkedin || '',
  });

  const [verifyForm, setVerifyForm] = useState({
    domainEmail: '',
    docType: 'CIN/GST',
    name: 'Certificate of Incorporation',
    url: '',
  });

  const status = company?.isVerified ? 'Verified' : company?.verificationStatus || 'Pending';

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      name: form.name,
      industry: form.industry,
      size: form.size,
      website: form.website,
      logoUrl: form.logoUrl,
      description: form.description,
      cultureOverview: form.cultureOverview,
      headquarters: { city: form.city, country: form.country },
      socialLinks: { linkedin: form.linkedin },
    });
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    onVerify(verifyForm);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-ink-200/80 bg-white p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-center gap-2 border-b border-ink-100 pb-3 dark:border-ink-800">
          <Building2 size={18} className="text-primary-600" />
          <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Organization Profile</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Company Name *</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Industry Domain</span>
            <input
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              placeholder="e.g. FinTech, SaaS, Cloud"
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Company Size</span>
            <select
              value={form.size}
              onChange={(e) => setForm({ ...form, size: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="startup">Startup (1-20)</option>
              <option value="small">Small (21-100)</option>
              <option value="medium">Medium (101-500)</option>
              <option value="large">Large (501-2000)</option>
              <option value="enterprise">Enterprise (2000+)</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Website URL</span>
            <input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://company.com"
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Headquarters City</span>
            <input
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">LinkedIn URL</span>
            <input
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
        </div>

        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">About & Mission</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>

        <label className="block">
          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Culture & Engineering Values</span>
          <textarea
            rows={2}
            value={form.cultureOverview}
            onChange={(e) => setForm({ ...form, cultureOverview: e.target.value })}
            className="mt-1 w-full rounded-xl border border-ink-200 p-3 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-primary-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
        >
          {saving ? 'Saving Profile...' : 'Save Organization Profile'}
        </button>
      </form>

      <div className="space-y-4 rounded-2xl border border-ink-200/80 bg-white p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <FileCheck2 size={18} className="text-primary-600" />
            <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Business Verification</h2>
          </div>
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
            status === 'Verified'
              ? 'bg-emerald-100 text-emerald-700'
              : status === 'Action Required'
                ? 'bg-rose-100 text-rose-700'
                : 'bg-amber-100 text-amber-800'
          }`}>
            {status === 'Verified' ? <CheckCircle2 size={12} /> : <ShieldAlert size={12} />}
            {status}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-ink-500">
          Verified companies can publish public jobs and campus drives immediately. Unverified organizations can draft postings while review is pending.
        </p>

        <form onSubmit={handleVerifySubmit} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Official Domain Email *</span>
            <input
              required
              type="email"
              value={verifyForm.domainEmail}
              onChange={(e) => setVerifyForm({ ...verifyForm, domainEmail: e.target.value })}
              placeholder="hr@yourcompany.com"
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Document Type</span>
            <select
              value={verifyForm.docType}
              onChange={(e) => setVerifyForm({ ...verifyForm, docType: e.target.value })}
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            >
              <option value="CIN/GST">CIN / GST Certificate</option>
              <option value="Incorporation">Certificate of Incorporation</option>
              <option value="MSME">MSME / Udyam Registration</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Document Reference / URL</span>
            <input
              value={verifyForm.url}
              onChange={(e) => setVerifyForm({ ...verifyForm, url: e.target.value })}
              placeholder="https://... or Registration ID"
              className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
            />
          </label>
          <button
            type="submit"
            disabled={verifying}
            className="w-full rounded-xl bg-ink-900 py-2.5 text-xs font-semibold text-white hover:bg-primary-600 dark:bg-white dark:text-ink-900"
          >
            {verifying ? 'Submitting...' : 'Submit Verification Documents'}
          </button>
        </form>
      </div>
    </div>
  );
}
