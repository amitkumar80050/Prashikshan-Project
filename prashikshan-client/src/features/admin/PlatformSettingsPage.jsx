import { useState } from 'react';
import { useGetSettingsQuery, useUpdateSettingMutation } from './adminApi';
import Button from '../../components/Button';

const KNOWN_SETTINGS = [
  { key: 'platform_name', label: 'Platform name', type: 'text' },
  { key: 'support_email', label: 'Support email', type: 'text' },
  { key: 'maintenance_mode', label: 'Maintenance mode', type: 'boolean' },
  { key: 'allow_self_registration', label: 'Allow self-registration', type: 'boolean' },
];

export default function PlatformSettingsPage() {
  const { data: settings = {}, isLoading } = useGetSettingsQuery();
  const [updateSetting, { isLoading: isSaving }] = useUpdateSettingMutation();
  const [draft, setDraft] = useState({});

  if (isLoading) return <p className="text-ink-500">Loading settings…</p>;

  const currentValue = (key) => (key in draft ? draft[key] : settings[key]);

  const handleSave = (key) => {
    updateSetting({ key, value: draft[key] });
  };

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-900">Platform Settings</h1>

      <div className="max-w-lg space-y-4">
        {KNOWN_SETTINGS.map((setting) => (
          <div key={setting.key} className="flex items-center justify-between rounded-card border border-ink-100 bg-paper p-4 shadow-card">
            <label htmlFor={setting.key} className="text-sm font-medium text-ink-700">
              {setting.label}
            </label>
            <div className="flex items-center gap-2">
              {setting.type === 'boolean' ? (
                <input
                  id={setting.key}
                  type="checkbox"
                  checked={!!currentValue(setting.key)}
                  onChange={(e) => setDraft((d) => ({ ...d, [setting.key]: e.target.checked }))}
                  className="h-4 w-4"
                />
              ) : (
                <input
                  id={setting.key}
                  value={currentValue(setting.key) || ''}
                  onChange={(e) => setDraft((d) => ({ ...d, [setting.key]: e.target.value }))}
                  className="rounded-card border border-ink-100 px-2 py-1 text-sm outline-none focus:border-ink-500"
                />
              )}
              <Button variant="outline" disabled={isSaving} onClick={() => handleSave(setting.key)}>
                Save
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}