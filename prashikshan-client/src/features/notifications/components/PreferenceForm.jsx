import { useState, useEffect } from 'react';
import {
  Bell,
  Mail,
  Smartphone,
  Moon,
  Save,
  CheckCircle2,
  FileText,
  Calendar,
  MessageSquare,
  UserCheck,
  GraduationCap,
  Award,
  Briefcase,
  Shield,
} from 'lucide-react';
import {
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from '../notificationApi';
import Button from '../../../components/Button';

const CATEGORIES_META = [
  {
    key: 'applications',
    title: 'Applications',
    desc: 'Status updates on your internship and job applications',
    icon: FileText,
  },
  {
    key: 'interviews',
    title: 'Interviews & Sessions',
    desc: 'Interview scheduling, invites, meeting links, and reminders',
    icon: Calendar,
  },
  {
    key: 'messages',
    title: 'Messages & Mentions',
    desc: 'Direct messages, group discussions, and @mentions in channels',
    icon: MessageSquare,
  },
  {
    key: 'mentorship',
    title: 'Mentorship',
    desc: 'Session requests, mentor confirmations, and review reminders',
    icon: UserCheck,
  },
  {
    key: 'courses',
    title: 'Courses & Training',
    desc: 'Batch schedules, assignments, and curriculum updates',
    icon: GraduationCap,
  },
  {
    key: 'certificates',
    title: 'Certificates',
    desc: 'Issued certificates, credential verification, and badge alerts',
    icon: Award,
  },
  {
    key: 'jobs',
    title: 'Jobs & Opportunities',
    desc: 'New listings matching your career preferences and skills',
    icon: Briefcase,
  },
  {
    key: 'system',
    title: 'System & Security',
    desc: 'Platform announcements, maintenance, and security notices',
    icon: Shield,
  },
];

export default function PreferenceForm() {
  const { data: preferences, isLoading } = useGetNotificationPreferencesQuery();
  const [updatePreferences, { isLoading: isUpdating }] = useUpdateNotificationPreferencesMutation();

  const [channels, setChannels] = useState({
    in_app: true,
    email: true,
    push: true,
  });

  const [categories, setCategories] = useState({});
  const [doNotDisturb, setDoNotDisturb] = useState({
    enabled: false,
    from: '22:00',
    to: '07:00',
  });

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (preferences) {
      if (preferences.channels) setChannels(preferences.channels);
      if (preferences.categories) setCategories(preferences.categories);
      if (preferences.doNotDisturb) setDoNotDisturb(preferences.doNotDisturb);
    }
  }, [preferences]);

  const handleToggleGlobalChannel = (channelKey) => {
    setChannels((prev) => ({
      ...prev,
      [channelKey]: !prev[channelKey],
    }));
  };

  const handleToggleCategoryChannel = (categoryKey, channelKey) => {
    setCategories((prev) => {
      const currentCat = prev[categoryKey] || { in_app: true, email: true, push: true };
      return {
        ...prev,
        [categoryKey]: {
          ...currentCat,
          [channelKey]: !currentCat[channelKey],
        },
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSaveSuccess(false);

    try {
      await updatePreferences({
        channels,
        categories,
        doNotDisturb,
      }).unwrap();

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err) {
      setErrorMessage(err?.data?.message || 'Could not update notification preferences.');
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-ink-400">
        Loading notification settings...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {saveSuccess && (
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 border border-emerald-200 animate-fade-in">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <span>Notification preferences saved successfully.</span>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-2xl bg-rose-50 p-3 text-xs text-rose-800 border border-rose-200">
          {errorMessage}
        </div>
      )}

      {/* Global Channel Delivery Toggles */}
      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink-900">
            Delivery Channels
          </h3>
          <p className="text-xs text-ink-500 mt-0.5">
            Choose where you would like to receive notifications across the platform.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* In-app */}
          <div
            onClick={() => handleToggleGlobalChannel('in_app')}
            className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
              channels.in_app
                ? 'border-violet-500 bg-violet-50/50 shadow-2xs'
                : 'border-ink-100 bg-ink-50/50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-100 text-violet-700">
                <Bell size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink-900">In-App Alerts</p>
                <p className="text-[10px] text-ink-400">Realtime bell & toasts</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={channels.in_app}
              onChange={() => {}}
              className="h-4 w-4 accent-violet-600 rounded"
            />
          </div>

          {/* Email */}
          <div
            onClick={() => handleToggleGlobalChannel('email')}
            className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
              channels.email
                ? 'border-violet-500 bg-violet-50/50 shadow-2xs'
                : 'border-ink-100 bg-ink-50/50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-700">
                <Mail size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink-900">Email Digest</p>
                <p className="text-[10px] text-ink-400">Important summaries</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={channels.email}
              onChange={() => {}}
              className="h-4 w-4 accent-violet-600 rounded"
            />
          </div>

          {/* Push */}
          <div
            onClick={() => handleToggleGlobalChannel('push')}
            className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
              channels.push
                ? 'border-violet-500 bg-violet-50/50 shadow-2xs'
                : 'border-ink-100 bg-ink-50/50 opacity-60'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-100 text-indigo-700">
                <Smartphone size={16} />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink-900">Push Alerts</p>
                <p className="text-[10px] text-ink-400">Browser & device push</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={channels.push}
              onChange={() => {}}
              className="h-4 w-4 accent-violet-600 rounded"
            />
          </div>
        </div>
      </div>

      {/* Category Preferences Matrix */}
      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs space-y-4">
        <div>
          <h3 className="font-display text-sm font-semibold text-ink-900">
            Category-Specific Notification Preferences
          </h3>
          <p className="text-xs text-ink-500 mt-0.5">
            Fine-tune which channels you prefer for each type of activity.
          </p>
        </div>

        <div className="divide-y divide-ink-50 border rounded-xl overflow-hidden">
          <div className="grid grid-cols-12 bg-ink-50/80 p-3 text-[11px] font-semibold text-ink-700 uppercase tracking-wider">
            <span className="col-span-6 sm:col-span-7">Category & Details</span>
            <span className="col-span-2 sm:col-span-1 text-center">In-App</span>
            <span className="col-span-2 text-center">Email</span>
            <span className="col-span-2 text-center">Push</span>
          </div>

          {CATEGORIES_META.map((cat) => {
            const Icon = cat.icon;
            const currentCat = categories[cat.key] || {
              in_app: true,
              email: cat.key !== 'messages',
              push: cat.key !== 'courses',
            };

            return (
              <div
                key={cat.key}
                className="grid grid-cols-12 items-center p-3.5 hover:bg-ink-50/40 transition text-xs"
              >
                <div className="col-span-6 sm:col-span-7 flex items-start gap-2.5 pr-2 min-w-0">
                  <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-ink-100 text-ink-600 mt-0.5">
                    <Icon size={14} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink-900 truncate">{cat.title}</p>
                    <p className="text-[11px] text-ink-400 line-clamp-1">{cat.desc}</p>
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 text-center">
                  <input
                    type="checkbox"
                    checked={!!currentCat.in_app && channels.in_app}
                    disabled={!channels.in_app}
                    onChange={() => handleToggleCategoryChannel(cat.key, 'in_app')}
                    className="h-4 w-4 accent-violet-600 rounded cursor-pointer disabled:opacity-30"
                  />
                </div>

                <div className="col-span-2 text-center">
                  <input
                    type="checkbox"
                    checked={!!currentCat.email && channels.email}
                    disabled={!channels.email}
                    onChange={() => handleToggleCategoryChannel(cat.key, 'email')}
                    className="h-4 w-4 accent-violet-600 rounded cursor-pointer disabled:opacity-30"
                  />
                </div>

                <div className="col-span-2 text-center">
                  <input
                    type="checkbox"
                    checked={!!currentCat.push && channels.push}
                    disabled={!channels.push}
                    onChange={() => handleToggleCategoryChannel(cat.key, 'push')}
                    className="h-4 w-4 accent-violet-600 rounded cursor-pointer disabled:opacity-30"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Do Not Disturb (Quiet Hours) */}
      <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-700">
              <Moon size={16} />
            </span>
            <div>
              <h4 className="text-xs font-semibold text-ink-900">Quiet Hours (Do Not Disturb)</h4>
              <p className="text-[11px] text-ink-400">
                Mute push and email notifications during designated study or sleep hours.
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={doNotDisturb.enabled}
              onChange={(e) =>
                setDoNotDisturb((prev) => ({ ...prev, enabled: e.target.checked }))
              }
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-ink-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-ink-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
          </label>
        </div>

        {doNotDisturb.enabled && (
          <div className="flex items-center gap-4 pt-2 border-t border-ink-50 text-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="text-ink-600 font-medium">From:</span>
              <input
                type="time"
                value={doNotDisturb.from}
                onChange={(e) =>
                  setDoNotDisturb((prev) => ({ ...prev, from: e.target.value }))
                }
                className="rounded-lg border border-ink-200 px-2 py-1 text-xs text-ink-800"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-ink-600 font-medium">To:</span>
              <input
                type="time"
                value={doNotDisturb.to}
                onChange={(e) =>
                  setDoNotDisturb((prev) => ({ ...prev, to: e.target.value }))
                }
                className="rounded-lg border border-ink-200 px-2 py-1 text-xs text-ink-800"
              />
            </div>
          </div>
        )}
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          variant="accent"
          type="submit"
          disabled={isUpdating}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-5 py-2.5"
        >
          <Save size={14} />
          {isUpdating ? 'Saving Changes...' : 'Save Notification Preferences'}
        </Button>
      </div>
    </form>
  );
}
