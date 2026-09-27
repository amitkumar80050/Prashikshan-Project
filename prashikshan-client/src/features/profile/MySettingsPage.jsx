import { useState, useEffect } from 'react';
import { useGetMySettingsQuery, useUpdateMySettingsMutation } from '../users/usersApi';
import { useTheme } from '../../context/ThemeContext';
import { SkeletonText } from '../../components/ui/Skeleton';

const TOGGLES = [
  { key: 'email', label: 'Email notifications', description: 'Receive updates via email' },
  { key: 'push', label: 'Push notifications', description: 'Browser/device push alerts' },
  { key: 'inApp', label: 'In-app notifications', description: 'Notification bell in the header' },
];

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-accent-600' : 'bg-ink-200 dark:bg-ink-700'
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
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState({ email: true, push: true, inApp: true });
  const [language, setLanguage] = useState('en');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.data) {
      setNotifications(data.data.notifications || { email: true, push: true, inApp: true });
      setLanguage(data.data.language || 'en');
    }
  }, [data]);

  if (isLoading) return <SkeletonText lines={10} />;

  const handleNotificationToggle = async (key, value) => {
    const updated = { ...notifications, [key]: value };
    setNotifications(updated);
    await updateSettings({ notifications: updated }).unwrap();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLanguageChange = async (e) => {
    const value = e.target.value;
    setLanguage(value);
    await updateSettings({ language: value }).unwrap();
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-lg font-semibold">Settings</h1>

      <div className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-ink-500">Appearance</h2>
        <div className="flex items-center justify-between rounded-card border border-ink-100 p-4 dark:border-ink-800">
          <div>
            <p className="text-sm font-medium">Dark mode</p>
            <p className="text-xs text-ink-400">Switch between light and dark themes</p>
          </div>
          <Toggle checked={theme === 'dark'} onChange={toggleTheme} />
        </div>
      </div>

      <div className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-ink-500">Language</h2>
        <select
          value={language}
          onChange={handleLanguageChange}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900"
        >
          <option value="en">English</option>
          <option value="hi">Hindi</option>
        </select>
      </div>

      <div className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-ink-500">Notifications</h2>
        <div className="space-y-2">
          {TOGGLES.map((t) => (
            <div key={t.key} className="flex items-center justify-between rounded-card border border-ink-100 p-4 dark:border-ink-800">
              <div>
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-ink-400">{t.description}</p>
              </div>
              <Toggle checked={notifications[t.key]} onChange={(v) => handleNotificationToggle(t.key, v)} />
            </div>
          ))}
        </div>
      </div>

      {saved && <p className="text-sm text-green-600">Settings saved.</p>}
      {saving && <p className="text-sm text-ink-400">Saving…</p>}
    </div>
  );
}
