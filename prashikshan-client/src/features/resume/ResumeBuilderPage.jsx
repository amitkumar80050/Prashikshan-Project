import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  FileText,
  History,
  Maximize2,
  Minimize2,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Share2,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  useListResumesQuery,
  useCreateResumeMutation,
  useUpdateResumeMutation,
  useDeleteResumeMutation,
  useListResumeVersionsQuery,
  useCreateResumeVersionMutation,
  useRestoreResumeVersionMutation,
  useUpdateResumeShareMutation,
} from './resumeApi';
import TemplatePicker from '../../components/resume/TemplatePicker';
import SectionEditor from '../../components/resume/SectionEditor';
import ResumePreview from '../../components/resume/ResumePreview';
import VersionHistory from '../../components/resume/VersionHistory';
import ExportButton from '../../components/resume/ExportButton';
import Button from '../../components/Button';
import Toast from '../../components/ui/Toast';
import { SkeletonText } from '../../components/ui/Skeleton';

export default function ResumeBuilderPage() {
  const { data: listRes, isLoading, isError, refetch } = useListResumesQuery();
  const resumes = listRes?.data || [];

  const [selectedId, setSelectedId] = useState(null);
  const activeResume = resumes.find((r) => r._id === selectedId) || resumes[0] || null;

  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [templateId, setTemplateId] = useState('modern');
  const [sections, setSections] = useState({});
  const [saveState, setSaveState] = useState('saved'); // 'saved' | 'saving' | 'dirty' | 'error'
  const [fullPreview, setFullPreview] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const [createResume, { isLoading: isCreating }] = useCreateResumeMutation();
  const [updateResume, { isLoading: isSaving }] = useUpdateResumeMutation();
  const [deleteResume] = useDeleteResumeMutation();
  const { data: versionsRes } = useListResumeVersionsQuery(activeResume?._id, {
    skip: !activeResume?._id || !showVersions,
  });
  const [createVersion, { isLoading: isCreatingVersion }] = useCreateResumeVersionMutation();
  const [restoreVersion, { isLoading: isRestoring }] = useRestoreResumeVersionMutation();
  const [updateShare, { isLoading: isUpdatingShare }] = useUpdateResumeShareMutation();

  const hydratedIdRef = useRef(null);

  useEffect(() => {
    if (activeResume && hydratedIdRef.current !== activeResume._id) {
      hydratedIdRef.current = activeResume._id;
      setSelectedId(activeResume._id);
      setTitle(activeResume.title || '');
      setTargetRole(activeResume.targetRole || '');
      setTemplateId(activeResume.templateId || 'modern');
      setSections(activeResume.sections || {});
      setSaveState('saved');
    }
  }, [activeResume]);

  // Debounced autosave
  useEffect(() => {
    if (!activeResume?._id || saveState !== 'dirty') return undefined;
    const timer = setTimeout(async () => {
      setSaveState('saving');
      try {
        await updateResume({
          id: activeResume._id,
          title,
          targetRole,
          templateId,
          sections,
        }).unwrap();
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [saveState, activeResume?._id, title, targetRole, templateId, sections, updateResume]);

  const handleManualSave = async () => {
    if (!activeResume?._id) return;
    setSaveState('saving');
    try {
      await updateResume({
        id: activeResume._id,
        title,
        targetRole,
        templateId,
        sections,
      }).unwrap();
      setSaveState('saved');
      setToastMsg({ type: 'success', message: 'Resume saved' });
    } catch (err) {
      setSaveState('error');
      setToastMsg({ type: 'error', message: err?.data?.message || 'Save failed' });
    }
  };

  const handleCreateResume = async (e) => {
    e.preventDefault();
    try {
      const res = await createResume({
        title: newTitle.trim() || 'Targeted Resume',
        targetRole: newRole.trim(),
        templateId: 'modern',
        importFromProfile: true,
      }).unwrap();
      const created = res?.data;
      setShowCreateModal(false);
      setNewTitle('');
      setNewRole('');
      if (created?._id) {
        hydratedIdRef.current = null;
        setSelectedId(created._id);
      }
      setToastMsg({ type: 'success', message: 'New resume created from your profile' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not create resume' });
    }
  };

  const handleDuplicate = async () => {
    if (!activeResume) return;
    try {
      const res = await createResume({
        title: `${title} (Copy)`,
        targetRole,
        templateId,
        duplicateFromId: activeResume._id,
      }).unwrap();
      if (res?.data?._id) {
        hydratedIdRef.current = null;
        setSelectedId(res.data._id);
      }
      setToastMsg({ type: 'success', message: 'Resume duplicated' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not duplicate resume' });
    }
  };

  const handleDelete = async () => {
    if (!activeResume || resumes.length <= 1) return;
    try {
      await deleteResume(activeResume._id).unwrap();
      hydratedIdRef.current = null;
      setSelectedId(null);
      setToastMsg({ type: 'success', message: 'Resume deleted' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not delete resume' });
    }
  };

  const handleCreateSnapshot = async (label) => {
    if (!activeResume) return;
    try {
      await createVersion({ id: activeResume._id, label }).unwrap();
      setToastMsg({ type: 'success', message: 'Version snapshot saved' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Snapshot failed' });
    }
  };

  const handleRestoreSnapshot = async (versionId) => {
    if (!activeResume) return;
    try {
      const res = await restoreVersion({ id: activeResume._id, versionId }).unwrap();
      const restored = res?.data;
      if (restored) {
        setSections(restored.sections || {});
        setTemplateId(restored.templateId || 'modern');
      }
      setShowVersions(false);
      setToastMsg({ type: 'success', message: 'Version restored' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Restore failed' });
    }
  };

  const handleShareToggle = async (opts) => {
    if (!activeResume) return;
    try {
      await updateShare({ id: activeResume._id, ...opts }).unwrap();
      setToastMsg({ type: 'success', message: 'Share settings updated' });
    } catch (err) {
      setToastMsg({ type: 'error', message: err?.data?.message || 'Could not update share settings' });
    }
  };

  if (isLoading) return <SkeletonText lines={10} />;
  if (isError) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 p-4 text-sm text-red-600">
        Could not load your resumes.{' '}
        <button type="button" onClick={refetch} className="font-semibold underline">
          Retry
        </button>
      </div>
    );
  }

  const shareUrl = activeResume?.shareToken
    ? `${window.location.origin}/public/resumes/${activeResume.shareToken}`
    : '';

  const exportFileName = `${(sections.personalInfo?.fullName || 'Student').replace(/\s+/g, '_')}_${(targetRole || title || 'Resume').replace(/\s+/g, '_')}.pdf`;

  return (
    <div className="space-y-5">
      {/* Header & Multi-Resume Bar */}
      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-600">
              Module 9 · Multi-Resume Studio
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-ink-900 dark:text-white">
              Resume Builder &amp; Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-ink-100 px-3 py-1 text-xs font-medium text-ink-600 dark:bg-ink-800 dark:text-ink-300">
              {saveState === 'saving'
                ? 'Saving…'
                : saveState === 'error'
                  ? 'Save failed — retry'
                  : saveState === 'dirty'
                    ? 'Unsaved changes'
                    : 'All changes saved'}
            </span>
            <Button variant="outline" size="sm" iconLeft={Save} loading={isSaving} onClick={handleManualSave}>
              Save
            </Button>
            <Button variant="outline" size="sm" iconLeft={History} onClick={() => setShowVersions(true)}>
              Versions ({activeResume?.versionCount || 0})
            </Button>
            <Button variant="outline" size="sm" iconLeft={Share2} onClick={() => setShowShareModal(true)}>
              Share
            </Button>
            <Button variant="outline" size="sm" iconLeft={Printer} onClick={() => window.print()}>
              Print
            </Button>
            <ExportButton
              resumeId={activeResume?._id}
              fileNameHint={exportFileName}
              onError={(msg) => setToastMsg({ type: 'error', message: msg })}
            />
          </div>
        </div>

        {/* Resume Selector Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-4 dark:border-ink-800">
          {resumes.map((r) => (
            <button
              key={r._id}
              type="button"
              onClick={() => {
                hydratedIdRef.current = null;
                setSelectedId(r._id);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                activeResume?._id === r._id
                  ? 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'
                  : 'border border-ink-200 bg-ink-50 text-ink-700 hover:bg-ink-100 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-200'
              }`}
            >
              <FileText size={13} />
              {r.title}
              {r.isDefault && <Star size={11} className="text-amber-400 fill-amber-400" />}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1 rounded-full border border-dashed border-primary-400 px-3 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/30"
          >
            <Plus size={13} /> New Resume
          </button>
          {activeResume && (
            <>
              <button
                type="button"
                onClick={handleDuplicate}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800"
              >
                <Copy size={13} /> Duplicate
              </button>
              {resumes.length > 1 && (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <Trash2 size={13} /> Delete
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Template Picker & Metadata */}
      {!fullPreview && (
        <div className="space-y-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm dark:border-ink-800 dark:bg-ink-900">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
                Resume Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setSaveState('dirty');
                }}
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                placeholder="e.g. Software Engineering Intern"
                onChange={(e) => {
                  setTargetRole(e.target.value);
                  setSaveState('dirty');
                }}
                className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              />
            </div>
          </div>

          <TemplatePicker
            value={templateId}
            onChange={(tpl) => {
              setTemplateId(tpl);
              setSaveState('dirty');
            }}
          />
        </div>
      )}

      {/* Split-Pane Editor + Live Preview */}
      <div className={fullPreview ? 'space-y-4' : 'grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr]'}>
        {!fullPreview && (
          <div>
            <SectionEditor
              sections={sections}
              onChange={(next) => {
                setSections(next);
                setSaveState('dirty');
              }}
            />
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Live ATS Preview
            </h2>
            <button
              type="button"
              onClick={() => setFullPreview((f) => !f)}
              className="inline-flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1 text-xs font-medium text-ink-700 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200"
            >
              {fullPreview ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              {fullPreview ? 'Exit Full Preview' : 'Full-Screen Preview'}
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-ink-200 bg-ink-100/70 p-4 dark:border-ink-800 dark:bg-ink-950/60">
            <ResumePreview sections={sections} templateId={templateId} />
          </div>
        </div>
      </div>

      <VersionHistory
        isOpen={showVersions}
        onClose={() => setShowVersions(false)}
        versions={versionsRes?.data || []}
        onCreateSnapshot={handleCreateSnapshot}
        onRestore={handleRestoreSnapshot}
        isSaving={isCreatingVersion}
        isRestoring={isRestoring}
      />

      {/* Create Resume Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-ink-900 dark:text-white">Create New Resume</h2>
              <button type="button" onClick={() => setShowCreateModal(false)} className="text-ink-400">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateResume} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">Resume Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Data Analytics Resume"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-ink-700 dark:text-ink-200">Target Role</label>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g. Data Analyst Intern"
                  className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary" size="sm" loading={isCreating}>Create from Profile</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Share Settings Modal */}
      {showShareModal && activeResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-ink-900">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-primary-600" />
                <h2 className="text-base font-semibold text-ink-900 dark:text-white">Share Settings</h2>
              </div>
              <button type="button" onClick={() => setShowShareModal(false)} className="text-ink-400">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-ink-100 p-3 dark:border-ink-800">
                <div>
                  <p className="text-sm font-semibold text-ink-900 dark:text-white">Public Recruiter Link</p>
                  <p className="text-xs text-ink-500">Allow read-only access via unique share link</p>
                </div>
                <button
                  type="button"
                  disabled={isUpdatingShare}
                  onClick={() =>
                    handleShareToggle({
                      visibility: activeResume.visibility === 'public' ? 'private' : 'public',
                    })
                  }
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    activeResume.visibility === 'public'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-ink-100 text-ink-600'
                  }`}
                >
                  {activeResume.visibility === 'public' ? 'Public' : 'Private'}
                </button>
              </div>

              {activeResume.visibility === 'public' && shareUrl && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 p-2.5 text-xs dark:border-ink-700 dark:bg-ink-800">
                    <input readOnly value={shareUrl} className="w-full bg-transparent outline-none" />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl);
                        setToastMsg({ type: 'success', message: 'Share link copied' });
                      }}
                      className="shrink-0 font-semibold text-primary-600"
                    >
                      Copy
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => handleShareToggle({ regenerateToken: true })}
                      className="inline-flex items-center gap-1 text-primary-600 hover:underline"
                    >
                      <RefreshCw size={12} /> Regenerate token
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShareToggle({ revoke: true })}
                      className="text-red-600 hover:underline"
                    >
                      Revoke &amp; make private
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Toast type={toastMsg.type} message={toastMsg.message} onClose={() => setToastMsg(null)} />
        </div>
      )}
    </div>
  );
}
