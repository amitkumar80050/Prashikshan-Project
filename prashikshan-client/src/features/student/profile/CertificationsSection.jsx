import { useState } from 'react';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import Button from '../../../components/Button';
import { useAddCertificationMutation, useRemoveCertificationMutation, useUpdateCertificationMutation } from '../studentApi';

const EMPTY_FORM = { name: '', issuer: '', issueDate: '', expirationDate: '', credentialId: '', credentialUrl: '' };

export default function CertificationsSection({ certifications = [] }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [addCertification, { isLoading: adding, error: addError }] = useAddCertificationMutation();
  const [updateCertification, { isLoading: updating, error: updateError }] = useUpdateCertificationMutation();
  const [removeCertification, { error: removeError }] = useRemoveCertificationMutation();
  const error = addError || updateError || removeError;

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const edit = (entry) => {
    setEditingId(entry._id);
    setForm({
      name: entry.name || '', issuer: entry.issuer || '', issueDate: entry.issueDate?.slice(0, 10) || '',
      expirationDate: entry.expirationDate?.slice(0, 10) || '', credentialId: entry.credentialId || '', credentialUrl: entry.credentialUrl || '',
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = { ...form, issueDate: form.issueDate || undefined, expirationDate: form.expirationDate || undefined };
    try {
      if (editingId) await updateCertification({ certificationId: editingId, ...payload }).unwrap();
      else await addCertification(payload).unwrap();
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch { /* The mutation error is shown beside the form. */ }
  };

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {certifications.length === 0 && <p className="text-sm text-ink-400">No certifications added yet.</p>}
        {certifications.map((entry) => (
          <article key={entry._id} className="flex items-start justify-between gap-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
            <div>
              <h3 className="text-sm font-semibold text-ink-900 dark:text-white">{entry.name}</h3>
              <p className="text-sm text-ink-500">{entry.issuer}</p>
              <p className="text-xs text-ink-400">
                {entry.issueDate ? `Issued ${new Date(entry.issueDate).toLocaleDateString()}` : 'Issue date not provided'}
                {entry.expirationDate ? ` · Expires ${new Date(entry.expirationDate).toLocaleDateString()}` : ''}
                {entry.credentialId ? ` · ID ${entry.credentialId}` : ''}
              </p>
              {entry.credentialUrl && <a href={entry.credentialUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent-600 hover:underline">View credential <ExternalLink size={12} /></a>}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => edit(entry)} aria-label={`Edit ${entry.name}`} className="text-ink-400 hover:text-ink-900 dark:hover:text-white"><Pencil size={15} /></button>
              <button type="button" onClick={() => removeCertification(entry._id)} aria-label={`Remove ${entry.name}`} className="text-ink-400 hover:text-red-600"><Trash2 size={15} /></button>
            </div>
          </article>
        ))}
      </div>

      <form onSubmit={submit} className="max-w-2xl space-y-3 rounded-card border border-ink-100 p-4 dark:border-ink-800">
        <h3 className="text-sm font-semibold">{editingId ? 'Edit certification' : 'Add certification'}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <input aria-label="Certification name" placeholder="Certification name" required maxLength={160} value={form.name} onChange={set('name')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input aria-label="Issuing organization" placeholder="Issuing organization" required maxLength={160} value={form.issuer} onChange={set('issuer')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <label className="space-y-1 text-xs text-ink-500">Issue date<input aria-label="Issue date" type="date" value={form.issueDate} onChange={set('issueDate')} className="block w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" /></label>
          <label className="space-y-1 text-xs text-ink-500">Expiration date<input aria-label="Expiration date" type="date" value={form.expirationDate} onChange={set('expirationDate')} className="block w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" /></label>
          <input aria-label="Credential ID" placeholder="Credential ID (optional)" maxLength={120} value={form.credentialId} onChange={set('credentialId')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input aria-label="Credential URL" type="url" placeholder="Credential URL (https://...)" value={form.credentialUrl} onChange={set('credentialUrl')} className="rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        {error && <p role="alert" className="text-sm text-red-600">{error.data?.message || 'Could not save certification. Please retry.'}</p>}
        <div className="flex gap-2"><Button type="submit" variant="accent" disabled={adding || updating}>{adding || updating ? 'Saving…' : editingId ? 'Save changes' : 'Add certification'}</Button>{editingId && <Button type="button" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>Cancel</Button>}</div>
      </form>
    </div>
  );
}
