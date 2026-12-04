import { useState, useEffect } from 'react';
import { Sun, Moon, Monitor, Lock, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  useGetMySettingsQuery,
  useUpdateMySettingsMutation,
  useChangePasswordMutation,
} from '../users/usersApi';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../../config/languages';
import { SkeletonText } from '../../components/ui/Skeleton';
import PasswordField from '../../components/ui/PasswordField';
import Button from '../../components/Button';

const TOGGLES = [
  { key: 'email', label: 'Email notifications', description: 'Receive updates via email' },
  { key: 'push', label: 'Push notifications', description: 'Browser/device push alerts' },
  { key: 'inApp', label: 'In-app notifications', description: 'Notification bell in the header' },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-primary-600' : 'bg-ink-200 dark:bg-ink-700'
      }`}
      role="switch"
      aria-checked={checked}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export default function MySettingsPage() {
  const { data, isLoading } = useGetMySettingsQuery();
  const [updateSettings, { isLoading: saving }] = useUpdateMySettingsMutation();
  const [changePassword, { isLoading: changingPassword }] = useChangePasswordMutation();
  const { preference, setPreference } = useTheme();
  const { language: currentGlobalLang, setLanguage: setGlobalLanguage, t } = useLanguage();
  const [notifications, setNotifications] = useState({ email: true, push: true, inApp: true });
  const [language, setLanguage] = useState(currentGlobalLang || 'en');
  const [saved, setSaved] = useState(false);

  // Password fields state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  useEffect(() => {
    if (data?.data) {
      setNotifications(data.data.notifications || { email: true, push: true, inApp: true });
      if (data.data.language) {
        setLanguage(data.data.language);
        if (data.data.language !== currentGlobalLang) {
          setGlobalLanguage(data.data.language);
        }
      }
      if (data.data.theme && data.data.theme !== preference) setPreference(data.data.theme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  if (isLoading) return <SkeletonText lines={10} />;

  const flashSaved = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleThemeChange = async (value) => {
    setPreference(value); // instant, local
    try {
      await updateSettings({ theme: value }).unwrap(); // remembered across devices
      flashSaved();
    } catch {
      // local theme already applied; server sync is best-effort
    }
  };

  const handleNotificationToggle = async (key, value) => {
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);
    await updateSettings({ notifications: updated }).unwrap();
    flashSaved();
  };

  const handleLanguageChange = async (e) => {
    const value = e.target.value;
    setLanguage(value);
    setGlobalLanguage(value);
    try {
      await updateSettings({ language: value }).unwrap();
      flashSaved();
    } catch {
      // Local language updated; backend sync is best-effort
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (!newPassword || newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    try {
      await changePassword({
        currentPassword,
        newPassword,
      }).unwrap();

      setPasswordSuccess('Password successfully updated. A confirmation email has been sent.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err?.data?.message || err?.message || 'Failed to update password. Please check your credentials.');
    }
  };

  return (
    <div className="mx-auto max-w-xl animate-fade-in space-y-8 pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">Account Settings</h1>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 dark:text-ink-400">
          Manage your account security, appearance, language, and notification preferences.
        </p>
      </div>

      {/* Password & Security Section (Highlighted) */}
      <div className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900 transition-colors">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
            <Lock size={16} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-ink-900 dark:text-white">Security & Password</h2>
            <p className="text-xs text-ink-500 dark:text-ink-400">
              Edit your password or set a direct password if you registered via Google.
            </p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4" noValidate>
          <PasswordField
            label="Current Password"
            id="currentPassword"
            placeholder="••••••••"
            value={currentPassword}
            onChange={(e) => {
              setCurrentPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
          />

          <PasswordField
            label="New Password"
            id="newPassword"
            placeholder="Minimum 8 characters"
            helperText="Must be at least 8 characters long."
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
          />

          <PasswordField
            label="Confirm New Password"
            id="confirmPassword"
            placeholder="Repeat new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (passwordError) setPasswordError('');
            }}
          />

          {passwordError && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
              <AlertCircle size={15} className="shrink-0 text-red-500" />
              <span>{passwordError}</span>
            </div>
          )}

          {passwordSuccess && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-3 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            loading={changingPassword}
            disabled={!newPassword || !confirmPassword}
            className="w-full sm:w-auto"
          >
            {changingPassword ? 'Updating password…' : 'Update Password'}
          </Button>
        </form>
      </div>

      {/* Appearance Section */}
      <div className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900 transition-colors">
        <h2 className="mb-1 text-sm sm:text-base font-semibold text-ink-900 dark:text-white">Appearance</h2>
        <p className="mb-4 text-xs text-ink-500 dark:text-ink-400">Choose your preferred workspace theme.</p>
        
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => handleThemeChange(value)}
              aria-pressed={preference === value}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 text-xs sm:text-sm font-medium transition-all ${
                preference === value
                  ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm dark:bg-primary-950/40 dark:text-primary-300 dark:border-primary-500'
                  : 'border-ink-200 text-ink-600 hover:border-ink-300 dark:border-ink-700 dark:text-ink-300 dark:hover:border-ink-600'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-400 dark:text-ink-500">
          "System" follows your operating system theme automatically.
        </p>
      </div>

      {/* Language Section */}
      <div className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900 transition-colors">
        <h2 className="mb-1 text-sm sm:text-base font-semibold text-ink-900 dark:text-white">
          {t('settings.language.title', 'Language')}
        </h2>
        <p className="mb-4 text-xs text-ink-500 dark:text-ink-400">
          {t('settings.language.subtitle', 'Select your preferred interface language for courses and platform navigation.')}
        </p>
        <select
          value={language}
          onChange={handleLanguageChange}
          aria-label={t('settings.language.selectorLabel', 'Select Platform Language')}
          className="w-full rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs sm:text-sm text-ink-800 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100"
        >
          {SUPPORTED_LANGUAGES.filter((l) => l.enabled).map((lang) => (
            <option key={lang.code} value={lang.code} lang={lang.code} dir={lang.dir}>
              {lang.nativeName} ({lang.englishName})
            </option>
          ))}
        </select>
      </div>

      {/* Notifications Section */}
      <div className="rounded-2xl border border-ink-200 bg-white p-5 sm:p-6 shadow-sm dark:border-ink-800 dark:bg-ink-900 transition-colors">
        <h2 className="mb-1 text-sm sm:text-base font-semibold text-ink-900 dark:text-white">Notifications</h2>
        <p className="mb-4 text-xs text-ink-500 dark:text-ink-400">Choose how you want to be notified of updates.</p>
        <div className="space-y-3">
          {TOGGLES.map((t) => (
            <div
              key={t.key}
              className="flex items-center justify-between rounded-xl border border-ink-100 p-3.5 dark:border-ink-800 hover:bg-ink-50/50 dark:hover:bg-ink-800/40 transition-colors"
            >
              <div>
                <p className="text-xs sm:text-sm font-semibold text-ink-900 dark:text-white">{t.label}</p>
                <p className="text-[11px] sm:text-xs text-ink-500 dark:text-ink-400">{t.description}</p>
              </div>
              <Toggle checked={notifications[t.key]} onChange={(v) => handleNotificationToggle(t.key, v)} />
            </div>
          ))}
        </div>
      </div>

      {saved && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg dark:bg-white dark:text-ink-900 animate-slide-up">
          <CheckCircle2 size={16} className="text-emerald-400 dark:text-emerald-600" />
          <span>Settings saved.</span>
        </div>
      )}
    </div>
  );
}

