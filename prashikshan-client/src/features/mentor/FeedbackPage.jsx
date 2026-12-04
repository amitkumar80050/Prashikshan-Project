import { useState } from 'react';
import { MessageSquareText, Send, Sparkles } from 'lucide-react';
import { useGetMyMenteesQuery, useGiveFeedbackMutation, useGetMyGivenFeedbackQuery } from './mentorApi';
import Button from '../../components/Button';

export default function FeedbackPage() {
  const { data: mentees = [] } = useGetMyMenteesQuery();
  const { data: response, isLoading } = useGetMyGivenFeedbackQuery();
  const feedback = response || [];
  const [giveFeedback, { isLoading: submitting }] = useGiveFeedbackMutation();
  const [menteeId, setMenteeId] = useState('');
  const [category, setCategory] = useState('general');
  const [content, setContent] = useState('');
  const [notice, setNotice] = useState('');
  const submit = async (event) => { event.preventDefault(); setNotice(''); try { await giveFeedback({ menteeId, category, content }).unwrap(); setNotice('Feedback sent to your mentee.'); setContent(''); } catch (e) { setNotice(e?.data?.message || 'Could not send feedback.'); } };
  return <div className="mx-auto max-w-5xl space-y-6"><header><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-violet-600"><Sparkles size={14}/> Growth through reflection</p><h1 className="mt-1 font-display text-2xl font-semibold">Feedback</h1><p className="mt-1 text-sm text-ink-500">Send thoughtful, actionable guidance and revisit what you have shared.</p></header>
    {notice && <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800">{notice}</p>}
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-ink-100 bg-paper p-5 shadow-card md:grid-cols-2"><h2 className="md:col-span-2 flex items-center gap-2 font-display text-lg font-semibold"><MessageSquareText size={18} className="text-violet-600"/>Write feedback</h2><select required value={menteeId} onChange={(e) => setMenteeId(e.target.value)} className="rounded-lg border border-ink-100 px-3 py-2.5 text-sm"><option value="">Choose a mentee</option>{mentees.map((mentee) => <option key={mentee._id} value={mentee._id}>{mentee.firstName} {mentee.lastName}</option>)}</select><select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-ink-100 px-3 py-2.5 text-sm">{[['general','General'],['technical','Technical skills'],['soft_skills','Communication & soft skills'],['career','Career guidance']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select><textarea required minLength={3} maxLength={3000} rows={4} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Share a strength, a practical next step, and encouragement…" className="md:col-span-2 rounded-lg border border-ink-100 px-3 py-2.5 text-sm outline-none focus:border-violet-400"/><div className="flex items-center justify-between md:col-span-2"><span className="text-xs text-ink-400">{content.length}/3000</span><Button type="submit" variant="accent" disabled={!menteeId || !content.trim() || submitting}><Send size={15}/>{submitting ? 'Sending…' : 'Send feedback'}</Button></div></form>
    <section><h2 className="mb-3 font-display text-lg font-semibold">Feedback history</h2>{isLoading ? <p className="text-sm text-ink-500">Loading feedback…</p> : feedback.length === 0 ? <p className="rounded-xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">Feedback you send will appear here.</p> : <div className="grid gap-3 md:grid-cols-2">{feedback.map((entry) => <article key={entry._id} className="rounded-2xl border border-ink-100 bg-paper p-4 shadow-card"><div className="flex items-center justify-between"><div><p className="font-semibold">{entry.mentee?.firstName} {entry.mentee?.lastName}</p><p className="text-xs capitalize text-violet-700">{entry.category?.replace('_',' ')}</p></div><time className="text-xs text-ink-400">{new Date(entry.createdAt).toLocaleDateString()}</time></div><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-ink-600">{entry.content}</p></article>)}</div>}</section>
  </div>;
}
