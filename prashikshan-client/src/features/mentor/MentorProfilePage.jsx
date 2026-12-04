import { useEffect, useState } from 'react';
import { BriefcaseBusiness, Clock3, Save, Sparkles } from 'lucide-react';
import { useGetMyMentorProfileQuery, useSaveMyMentorProfileMutation } from './mentorApi';
import Button from '../../components/Button';

const blank = { designation: '', department: '', expertise: '', bio: '', experienceYears: 0, linkedin: '', maxStudentsCapacity: 15, availability: [], isAvailable: true };
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function MentorProfilePage() {
  const { data: response, isLoading } = useGetMyMentorProfileQuery();
  const [save, { isLoading: saving }] = useSaveMyMentorProfileMutation();
  const [form, setForm] = useState(blank);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const profile = response;
    if (profile) setForm({ ...blank, ...profile, expertise: (profile.expertise || []).join(', ') });
  }, [response]);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const toggleDay = (dayOfWeek) => {
    const exists = form.availability.some((slot) => slot.dayOfWeek === dayOfWeek);
    update('availability', exists ? form.availability.filter((slot) => slot.dayOfWeek !== dayOfWeek) : [...form.availability, { dayOfWeek, startTime: '09:00', endTime: '17:00' }]);
  };
  const setSlot = (dayOfWeek, key, value) => update('availability', form.availability.map((slot) => slot.dayOfWeek === dayOfWeek ? { ...slot, [key]: value } : slot));
  const submit = async (event) => {
    event.preventDefault(); setNotice('');
    try { await save({ ...form, expertise: form.expertise.split(',').map((item) => item.trim()).filter(Boolean), experienceYears: Number(form.experienceYears), maxStudentsCapacity: Number(form.maxStudentsCapacity) }).unwrap(); setNotice('Your mentor profile is saved.'); }
    catch (error) { setNotice(error?.data?.message || 'Could not save your profile.'); }
  };
  if (isLoading) return <p className="text-ink-500">Loading profile…</p>;
  return <form onSubmit={submit} className="mx-auto max-w-4xl space-y-6">
    <header className="rounded-2xl bg-gradient-to-r from-indigo-950 to-violet-800 p-7 text-white"><div className="flex items-center gap-3"><Sparkles className="text-amber-300"/><div><p className="text-xs uppercase tracking-[.2em] text-violet-200">Your mentor presence</p><h1 className="mt-1 font-display text-2xl font-semibold">Build your profile</h1></div></div><p className="mt-3 max-w-2xl text-sm text-violet-100">Help students understand your experience, the topics you can support, and when you are available.</p></header>
    {notice && <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800">{notice}</p>}
    <section className="grid gap-4 rounded-2xl border border-ink-100 bg-paper p-5 shadow-card md:grid-cols-2"><h2 className="md:col-span-2 flex items-center gap-2 font-display text-lg font-semibold"><BriefcaseBusiness size={18}/> Experience</h2>
      <input required value={form.designation} onChange={(e) => update('designation', e.target.value)} placeholder="Current role or title" className="rounded-lg border border-ink-100 px-3 py-2 text-sm"/>
      <input value={form.department} onChange={(e) => update('department', e.target.value)} placeholder="Department or industry" className="rounded-lg border border-ink-100 px-3 py-2 text-sm"/>
      <input value={form.expertise} onChange={(e) => update('expertise', e.target.value)} placeholder="Expertise (comma separated)" className="rounded-lg border border-ink-100 px-3 py-2 text-sm"/>
      <div className="grid grid-cols-2 gap-3"><label className="text-xs text-ink-500">Years experience<input type="number" min="0" max="70" value={form.experienceYears} onChange={(e) => update('experienceYears', e.target.value)} className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2 text-sm text-ink-900"/></label><label className="text-xs text-ink-500">Mentee capacity<input type="number" min="1" max="100" value={form.maxStudentsCapacity} onChange={(e) => update('maxStudentsCapacity', e.target.value)} className="mt-1 w-full rounded-lg border border-ink-100 px-3 py-2 text-sm text-ink-900"/></label></div>
      <input value={form.linkedin} onChange={(e) => update('linkedin', e.target.value)} type="url" placeholder="LinkedIn profile URL (optional)" className="rounded-lg border border-ink-100 px-3 py-2 text-sm"/>
      <textarea value={form.bio} onChange={(e) => update('bio', e.target.value)} placeholder="A short introduction and how you like to help" rows={4} className="md:col-span-2 rounded-lg border border-ink-100 px-3 py-2 text-sm"/>
      <label className="md:col-span-2 flex items-center justify-between rounded-xl bg-violet-50 p-4"><span><strong className="block text-sm text-violet-950">Accepting mentorship requests</strong><span className="text-xs text-violet-700">Pause your marketplace profile any time.</span></span><input type="checkbox" checked={form.isAvailable} onChange={(e) => update('isAvailable', e.target.checked)} className="h-5 w-5 accent-violet-700"/></label>
    </section>
    <section className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-card"><h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Clock3 size={18}/> Weekly availability</h2><p className="mt-1 text-sm text-ink-500">These preferred windows help students plan. Confirmed sessions block overlapping bookings.</p><div className="mt-4 space-y-2">{days.map((day, index) => { const slot = form.availability.find((item) => item.dayOfWeek === index); return <div key={day} className={`grid items-center gap-3 rounded-xl p-3 sm:grid-cols-[130px_1fr_1fr] ${slot ? 'bg-violet-50' : 'bg-ink-50/60'}`}><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={!!slot} onChange={() => toggleDay(index)} className="accent-violet-700"/>{day}</label>{slot ? <><input aria-label={`${day} starts`} type="time" value={slot.startTime} onChange={(e) => setSlot(index, 'startTime', e.target.value)} className="rounded-lg border border-ink-100 bg-white px-2 py-1.5 text-sm"/><input aria-label={`${day} ends`} type="time" value={slot.endTime} onChange={(e) => setSlot(index, 'endTime', e.target.value)} className="rounded-lg border border-ink-100 bg-white px-2 py-1.5 text-sm"/></> : <span className="text-xs text-ink-400 sm:col-span-2">Unavailable</span>}</div>; })}</div></section>
    <Button type="submit" variant="accent" disabled={saving} className="w-full sm:w-auto"><Save size={16}/>{saving ? 'Saving…' : 'Save mentor profile'}</Button>
  </form>;
}
