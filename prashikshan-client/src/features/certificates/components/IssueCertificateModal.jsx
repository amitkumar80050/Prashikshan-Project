import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Award, CheckCircle2, AlertCircle, Loader2, Sparkles, Eye } from 'lucide-react';
import { useIssueCertificateMutation } from '../certificateApi';
import CertificateViewer from './CertificateViewer';

export default function IssueCertificateModal({ isOpen, onClose, defaultType = 'course_completion' }) {
  const [issueCertificate, { isLoading }] = useIssueCertificateMutation();
  const [successCert, setSuccessCert] = useState(null);
  const [serverError, setServerError] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      type: defaultType,
      title: '',
      recipientName: '',
      recipientEmail: '',
      issuer: '',
      organization: 'Prashikshan Platform',
      grade: 'Distinction (A+)',
      duration: '12 Weeks',
      skills: 'React, Node.js, System Architecture',
      description: 'Successfully completed rigorous practical assessments and capstone requirements with distinction.',
      projectTitle: '',
      score: 95,
      maxScore: 100,
    },
  });

  const formValues = watch();

  if (!isOpen) return null;

  const onSubmit = async (values) => {
    setServerError(null);
    try {
      const payload = {
        type: values.type,
        title: values.title.trim(),
        recipientName: values.recipientName.trim(),
        recipientEmail: values.recipientEmail?.trim() || undefined,
        issuer: values.issuer.trim(),
        organization: values.organization.trim(),
        grade: values.grade.trim() || undefined,
        duration: values.duration.trim() || undefined,
        description: values.description.trim() || undefined,
        skills: values.skills
          ? values.skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        completionEvidence: {
          projectTitle: values.projectTitle?.trim() || undefined,
          score: values.score ? Number(values.score) : undefined,
          maxScore: values.maxScore ? Number(values.maxScore) : undefined,
        },
      };

      const result = await issueCertificate(payload).unwrap();
      setSuccessCert(result.data || result);
    } catch (err) {
      setServerError(err.data?.message || err.message || 'Failed to issue certificate');
    }
  };

  const handleClose = () => {
    reset();
    setSuccessCert(null);
    setServerError(null);
    setPreviewMode(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="relative my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-100 pb-4 dark:border-ink-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
              <Award size={22} />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-ink-900 dark:text-white">
                Issue Verifiable Certificate
              </h3>
              <p className="text-xs text-ink-500">
                Generate tamper-proof credentials with cryptographic SHA-256 and QR verification.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-600 dark:hover:bg-ink-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Success View */}
        {successCert ? (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
              <CheckCircle2 size={32} />
            </div>
            <h4 className="mt-4 font-display text-xl font-bold text-ink-900 dark:text-white">
              Certificate Successfully Issued!
            </h4>
            <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">
              Unique ID: <strong className="font-mono text-amber-600 dark:text-amber-400">{successCert.certificateNumber}</strong>
            </p>
            <p className="mt-2 text-xs text-ink-500">
              The recipient has been notified and the certificate is immediately verifiable via QR code or public portal.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={`/verify-certificate/${successCert.certificateNumber}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                View Public Verification Page
              </a>
              <button
                type="button"
                onClick={() => {
                  setSuccessCert(null);
                  reset();
                }}
                className="btn-secondary"
              >
                Issue Another Certificate
              </button>
            </div>
          </div>
        ) : previewMode ? (
          /* Live Preview Mode */
          <div className="py-4 space-y-4">
            <CertificateViewer
              certificate={{
                ...formValues,
                skills: formValues.skills ? formValues.skills.split(',').map((s) => s.trim()) : [],
                certificateNumber: 'PRASH-PREVIEW-2026-LIVE',
                issuedAt: new Date(),
                integrityHash: 'preview-deterministic-sha256-hash',
              }}
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className="btn-secondary"
              >
                Back to Edit
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
            {serverError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
                <AlertCircle size={16} className="shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Certificate Type */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Certificate Type *
                </label>
                <select
                  {...register('type', { required: 'Type is required' })}
                  className="input mt-1 w-full"
                >
                  <option value="course_completion">Course Certificate</option>
                  <option value="internship_completion">Internship Certificate</option>
                  <option value="project_completion">Project Certificate</option>
                  <option value="training_completion">Training Certificate</option>
                  <option value="custom">Custom Academic Credential</option>
                </select>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Course / Project / Program Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Full Stack Cloud Apprenticeship"
                  {...register('title', { required: 'Title is required' })}
                  className="input mt-1 w-full"
                />
                {errors.title && (
                  <p className="mt-0.5 text-xs text-red-600">{errors.title.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Recipient Full Name */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Recipient Student Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  {...register('recipientName', { required: 'Recipient name is required' })}
                  className="input mt-1 w-full"
                />
                {errors.recipientName && (
                  <p className="mt-0.5 text-xs text-red-600">{errors.recipientName.message}</p>
                )}
              </div>

              {/* Recipient Email (Optional for notification) */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Recipient Email (For In-App Notification)
                </label>
                <input
                  type="email"
                  placeholder="student@example.com"
                  {...register('recipientEmail')}
                  className="input mt-1 w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Issuer Name */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Issuer / Signatory Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dr. Rajesh Kumar, Lead Trainer"
                  {...register('issuer', { required: 'Issuer name is required' })}
                  className="input mt-1 w-full"
                />
              </div>

              {/* Organization */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Issuing Organization / College
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prashikshan Institute of Technology"
                  {...register('organization')}
                  className="input mt-1 w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Grade */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Grade / Distinction
                </label>
                <input
                  type="text"
                  placeholder="e.g. Distinction (A+)"
                  {...register('grade')}
                  className="input mt-1 w-full"
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Duration / Hours
                </label>
                <input
                  type="text"
                  placeholder="e.g. 12 Weeks (120 Hours)"
                  {...register('duration')}
                  className="input mt-1 w-full"
                />
              </div>

              {/* Score */}
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Evaluation Score
                </label>
                <input
                  type="number"
                  placeholder="e.g. 95"
                  {...register('score')}
                  className="input mt-1 w-full"
                />
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Verified Skills (Comma-separated)
              </label>
              <input
                type="text"
                placeholder="e.g. React, Node.js, REST APIs, System Design"
                {...register('skills')}
                className="input mt-1 w-full"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Evaluation Remarks / Citation
              </label>
              <textarea
                rows={2}
                placeholder="Citation or commendation text on the certificate..."
                {...register('description')}
                className="input mt-1 w-full"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-ink-100 pt-4 dark:border-ink-800">
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400"
              >
                <Eye size={15} />
                <span>Live Certificate Preview</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Issuing Certificate…</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Issue & Sign Certificate</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
