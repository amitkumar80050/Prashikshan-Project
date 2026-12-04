import { useState } from 'react';
import { Settings, Save, ShieldAlert, CheckCircle, Info } from 'lucide-react';
import { useGetSettingsQuery, useUpdateSettingMutation } from './adminApi';
import AdminNav from './components/AdminNav';

const KNOWN_SETTINGS = [
  {
    key: 'platform_name',
    label: 'Platform Name',
    description: 'Displayed on portal headers, email templates, and verification documents.',
    type: 'text',
    default: 'Prashikshan',
  },
  {
    key: 'support_email',
    label: 'Official Support Email',
    description: 'Recipients for student grievance escalations and helpdesk requests.',
    type: 'text',
    default: 'support@prashikshan.gov.in',
  },
  {
    key: 'maintenance_mode',
    label: 'System Maintenance Mode',
    description: 'Restricts platform access for non-admin accounts during deployment windows.',
    type: 'boolean',
    default: false,
  },
  {
    key: 'allow_self_registration',
    label: 'Allow Open Self-Registration',
    description: 'Permits students and candidates to register public accounts without invitation.',
    type: 'boolean',
    default: true,
  },
  {
    key: 'session_timeout_minutes',
    label: 'Admin Session Inactivity Timeout (Minutes)',
    description: 'Auto-terminates idle super admin sessions for privileged security enforcement.',
    type: 'number',
    default: 30,
  },
  {
    key: 'enable_ai_assistant',
    label: 'Enable Prashikshan AI Assistant',
    description: 'Powers resume analysis, interview coaching, and automated job matching.',
    type: 'boolean',
    default: true,
  },
  {
    key: 'require_email_verification',
    label: 'Enforce Verified Emails for Sensitive Workflows',
    description: 'Requires verified email addresses before issuing certificates or booking mentors.',
    type: 'boolean',
    default: true,
  },
];

export default function PlatformSettingsPage() {
  const { data: settings = {}, isLoading } = useGetSettingsQuery();
  const [updateSetting, { isLoading: isSaving }] = useUpdateSettingMutation();
  const [draft, setDraft] = useState({});
  const [savedKey, setSavedKey] = useState(null);

  const currentValue = (key, fallback) => {
    if (key in draft) return draft[key];
    if (key in settings) return settings[key];
    return fallback;
  };

  const handleSave = async (key) => {
    const val = currentValue(key, KNOWN_SETTINGS.find((s) => s.key === key)?.default);
    try {
      await updateSetting({ key, value: val }).unwrap();
      setSavedKey(key);
      setTimeout(() => setSavedKey(null), 2500);
    } catch (err) {
      console.error('Failed to update setting:', err);
    }
  };

  return (
    <div className="space-y-6">
      <AdminNav />

      <div>
        <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
          System Configuration & Platform Governance
        </h1>
        <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
          Tune global governance rules, maintenance locks, security timeouts, and platform features.
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent-600 border-t-transparent" />
        </div>
      ) : (
        <div className="space-y-4 max-w-4xl">
          {KNOWN_SETTINGS.map((setting) => {
            const val = currentValue(setting.key, setting.default);
            const isDirty = setting.key in draft;
            const isSaved = savedKey === setting.key;

            return (
              <div
                key={setting.key}
                className="flex flex-col justify-between gap-4 rounded-card border border-ink-100 bg-white p-5 shadow-card sm:flex-row sm:items-center dark:border-ink-800 dark:bg-ink-900"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor={setting.key}
                      className="font-semibold text-sm text-ink-900 dark:text-white"
                    >
                      {setting.label}
                    </label>
                    {setting.key === 'maintenance_mode' && val && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/50 dark:text-rose-400">
                        <ShieldAlert size={10} /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-500 dark:text-ink-400">{setting.description}</p>
                  <p className="font-mono text-[10px] text-ink-400">Key: {setting.key}</p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  {setting.type === 'boolean' ? (
                    <label className="relative inline-flex cursor-pointer items-center">
                      <input
                        id={setting.key}
                        type="checkbox"
                        checked={!!val}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, [setting.key]: e.target.checked }))
                        }
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-ink-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-ink-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-accent-600 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none dark:bg-ink-700" />
                    </label>
                  ) : setting.type === 'number' ? (
                    <input
                      id={setting.key}
                      type="number"
                      value={val}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [setting.key]: Number(e.target.value) }))
                      }
                      className="w-24 rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                    />
                  ) : (
                    <input
                      id={setting.key}
                      type="text"
                      value={val || ''}
                      onChange={(e) =>
                        setDraft((prev) => ({ ...prev, [setting.key]: e.target.value }))
                      }
                      className="w-64 rounded-card border border-ink-200 bg-white px-3 py-1.5 text-xs text-ink-900 outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800 dark:text-white"
                    />
                  )}

                  <button
                    type="button"
                    disabled={!isDirty || isSaving}
                    onClick={() => handleSave(setting.key)}
                    className="inline-flex items-center gap-1 rounded-card bg-ink-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-800 disabled:opacity-40 dark:bg-accent-600 dark:hover:bg-accent-700"
                  >
                    {isSaved ? <CheckCircle size={12} /> : <Save size={12} />}
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}