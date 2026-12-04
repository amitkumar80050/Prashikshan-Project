import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, CheckCircle2, Plus, X, XCircle } from 'lucide-react';
import {
  useListDrivesQuery,
  useListDriveApplicationsQuery,
  useListDriveOffersQuery,
  useReleaseDriveOfferMutation,
  useRespondDriveOfferMutation,
} from './placementApi';
import Toast from '../../components/Toast';

export default function DriveOffersPage() {
  const [searchParams] = useSearchParams();
  const { data: drives = [] } = useListDrivesQuery();
  const [driveId, setDriveId] = useState(searchParams.get('driveId') || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!driveId && drives.length > 0) setDriveId(drives[0]._id);
  }, [drives, driveId]);

  const { data: offers = [] } = useListDriveOffersQuery(driveId, { skip: !driveId });
  const { data: applications = [] } = useListDriveApplicationsQuery({ id: driveId }, { skip: !driveId });
  const [releaseOffer, { isLoading: releasing }] = useReleaseDriveOfferMutation();
  const [respondOffer] = useRespondDriveOfferMutation();

  const [form, setForm] = useState({
    applicationId: '',
    studentId: '',
    companyName: '',
    roleTitle: '',
    ctcLpa: 8.0,
    tier: 'standard',
  });

  const handleSelectApp = (appId) => {
    const app = applications.find((a) => a._id === appId);
    setForm((prev) => ({
      ...prev,
      applicationId: appId,
      studentId: app?.studentId?._id || '',
      roleTitle: app?.roleTitle || prev.roleTitle,
      companyName: app?.companyId?.name || prev.companyName,
    }));
  };

  const handleRelease = async (e) => {
    e.preventDefault();
    try {
      await releaseOffer({ id: driveId, ...form }).unwrap();
      setModalOpen(false);
      setToast({ message: 'Placement offer released and student notified', type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Offer blocked by placement policy', type: 'error' });
    }
  };

  const handleRespond = async (offerId, status) => {
    try {
      await respondOffer({ id: driveId, offerId, status }).unwrap();
      setToast({ message: `Offer marked as ${status}`, type: 'success' });
    } catch (err) {
      setToast({ message: err?.data?.message || 'Could not update offer', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">Selections & Offer Tracker</h1>
          <p className="mt-1 text-sm text-ink-500">
            Release policy-checked offer letters, track CTC packages, and log student accept/decline responses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={driveId}
            onChange={(e) => setDriveId(e.target.value)}
            className="rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 dark:border-ink-700 dark:bg-ink-900 dark:text-white"
          >
            {drives.map((d) => (
              <option key={d._id} value={d._id}>{d.title}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-primary-700"
          >
            <Plus size={16} /> Release Offer
          </button>
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-200 bg-white p-12 text-center dark:border-ink-800 dark:bg-ink-900">
          <Award size={32} className="mx-auto text-ink-300" />
          <p className="mt-3 text-sm font-medium text-ink-600 dark:text-ink-300">No offers released for this drive yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {offers.map((offer) => {
            const studentName =
              offer.studentId?.user?.name ||
              `${offer.studentId?.user?.firstName || ''} ${offer.studentId?.user?.lastName || ''}`.trim() ||
              'Student';

            return (
              <div key={offer._id} className="rounded-2xl border border-ink-200/80 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold text-ink-900 dark:text-white">{studentName}</p>
                    <p className="text-xs text-ink-500">{offer.companyName} · {offer.roleTitle}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    offer.status === 'accepted'
                      ? 'bg-emerald-100 text-emerald-700'
                      : offer.status === 'declined'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                  }`}>
                    {offer.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-ink-50 p-3 dark:bg-ink-800/60">
                  <span className="text-xs text-ink-500">Offered CTC</span>
                  <span className="font-display text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {offer.ctcLpa} LPA
                  </span>
                </div>

                {offer.status === 'released' && (
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleRespond(offer._id, 'accepted')}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 size={13} /> Mark Accepted
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRespond(offer._id, 'declined')}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-rose-200 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <XCircle size={13} /> Declined
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="flex items-center justify-between border-b border-ink-100 pb-3 dark:border-ink-800">
              <h2 className="font-display text-base font-bold text-ink-900 dark:text-white">Release Placement Offer</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-ink-400 hover:text-ink-700">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleRelease} className="mt-4 space-y-3.5">
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Candidate *</span>
                <select
                  required
                  value={form.applicationId}
                  onChange={(e) => handleSelectApp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                >
                  <option value="">Select candidate...</option>
                  {applications.map((a) => {
                    const name = a.studentId?.user?.name || `${a.studentId?.user?.firstName || ''} ${a.studentId?.user?.lastName || ''}`.trim() || 'Candidate';
                    return (
                      <option key={a._id} value={a._id}>
                        {name} ({a.stage})
                      </option>
                    );
                  })}
                </select>
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Company Name *</span>
                <input
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="e.g. Infosys"
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Role Title *</span>
                <input
                  required
                  value={form.roleTitle}
                  onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                  placeholder="e.g. Systems Engineer"
                  className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">CTC (LPA) *</span>
                  <input
                    required
                    type="number"
                    step="0.5"
                    value={form.ctcLpa}
                    onChange={(e) => setForm({ ...form, ctcLpa: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">Offer Tier</span>
                  <select
                    value={form.tier}
                    onChange={(e) => setForm({ ...form, tier: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-ink-200 px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                  >
                    <option value="standard">Standard</option>
                    <option value="dream">Dream</option>
                    <option value="super_dream">Super Dream</option>
                  </select>
                </label>
              </div>
              <button
                type="submit"
                disabled={releasing}
                className="w-full rounded-xl bg-primary-600 py-2.5 text-xs font-semibold text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {releasing ? 'Releasing Offer...' : 'Release Policy-Checked Offer'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
