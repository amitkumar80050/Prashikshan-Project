import { useState, useEffect } from 'react';
import { useGetMyProfileQuery, useUpdateMyProfileMutation, useUploadMyAvatarMutation } from '../users/usersApi';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/Button';
import { SkeletonText } from '../../components/ui/Skeleton';

export default function MyProfilePage() {
  const { data, isLoading } = useGetMyProfileQuery();
  const [updateProfile, { isLoading: saving }] = useUpdateMyProfileMutation();
  const [uploadAvatar, { isLoading: uploading }] = useUploadMyAvatarMutation();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', bio: '' });

  const profile = data?.data;

  useEffect(() => {
    if (profile) {
      setForm({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        phone: profile.phone || '',
        bio: profile.profile?.bio || '',
      });
    }
  }, [profile]);

  if (isLoading) return <SkeletonText lines={8} />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile(form).unwrap();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    await uploadAvatar(formData).unwrap();
  };

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-6 text-lg font-semibold">My Profile</h1>

      <div className="mb-6 flex items-center gap-4">
        <Avatar name={`${profile?.firstName} ${profile?.lastName}`} src={profile?.profile?.avatar} size={64} />
        <label className="cursor-pointer text-sm font-medium text-accent-600 hover:underline">
          {uploading ? 'Uploading…' : 'Change photo'}
          <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </label>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 rounded-card border border-ink-100 p-4 text-sm dark:border-ink-800">
        <div>
          <p className="text-ink-400">Email</p>
          <p className="font-medium">{profile?.email}</p>
        </div>
        <div>
          <p className="text-ink-400">Role</p>
          <p className="font-medium capitalize">{profile?.role?.replace('_', ' ')}</p>
        </div>
        <div>
          <p className="text-ink-400">Email verified</p>
          <p className="font-medium">{profile?.isEmailVerified ? 'Yes' : 'No'}</p>
        </div>
        <div>
          <p className="text-ink-400">Member since</p>
          <p className="font-medium">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-3">
          <input placeholder="First name" value={form.firstName} onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
          <input placeholder="Last name" value={form.lastName} onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        </div>
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        <textarea placeholder="Bio" rows={3} maxLength={500} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm dark:border-ink-800 dark:bg-ink-900" />
        {saved && <p className="text-sm text-green-600">Profile updated.</p>}
        <Button type="submit" variant="accent" disabled={saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </div>
  );
}
