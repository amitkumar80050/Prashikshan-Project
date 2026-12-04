import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CalendarDays,
  Plus,
  Trash2,
  ChevronLeft,
  Loader2,
  Video,
  MapPin,
  Sparkles,
  Award,
} from 'lucide-react';
import Button from '../../components/Button';
import {
  useCreateEventMutation,
  useUpdateEventMutation,
  useGetEventByIdQuery,
} from './eventsApi';

export default function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { data: existingData, isLoading: isLoadingEvent } = useGetEventByIdQuery(id, {
    skip: !isEditing,
  });

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();

  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'webinar',
    category: 'technical',
    mode: 'online',
    location: '',
    meetingLink: '',
    bannerUrl: '',
    startDate: '',
    endDate: '',
    durationMinutes: 60,
    capacity: 100,
    registrationDeadline: '',
    certificateEligible: true,
    tagsString: '',
    prerequisitesString: '',
    speakers: [{ name: '', title: '', company: '', bio: '' }],
  });

  const [errorMsg, setErrorMsg] = useState(null);

  // Populate form if editing
  useEffect(() => {
    if (isEditing && existingData?.data) {
      const e = existingData.data;
      setForm({
        title: e.title || '',
        description: e.description || '',
        type: e.type || 'webinar',
        category: e.category || 'technical',
        mode: e.mode || 'online',
        location: e.location || '',
        meetingLink: e.meetingLink || '',
        bannerUrl: e.bannerUrl || '',
        startDate: e.startDate ? new Date(e.startDate).toISOString().slice(0, 16) : '',
        endDate: e.endDate ? new Date(e.endDate).toISOString().slice(0, 16) : '',
        durationMinutes: e.durationMinutes || 60,
        capacity: e.capacity ?? 100,
        registrationDeadline: e.registrationDeadline
          ? new Date(e.registrationDeadline).toISOString().slice(0, 16)
          : '',
        certificateEligible: e.certificateEligible ?? true,
        tagsString: (e.tags || []).join(', '),
        prerequisitesString: (e.prerequisites || []).join(', '),
        speakers: e.speakers && e.speakers.length > 0
          ? e.speakers
          : [{ name: '', title: '', company: '', bio: '' }],
      });
    }
  }, [isEditing, existingData]);

  const handleSpeakerChange = (idx, field, value) => {
    const updated = [...form.speakers];
    updated[idx][field] = value;
    setForm((f) => ({ ...f, speakers: updated }));
  };

  const addSpeaker = () => {
    setForm((f) => ({
      ...f,
      speakers: [...f.speakers, { name: '', title: '', company: '', bio: '' }],
    }));
  };

  const removeSpeaker = (idx) => {
    setForm((f) => ({
      ...f,
      speakers: f.speakers.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    const payload = {
      title: form.title,
      description: form.description,
      type: form.type,
      category: form.category,
      mode: form.mode,
      location: form.location,
      meetingLink: form.meetingLink,
      bannerUrl: form.bannerUrl,
      startDate: new Date(form.startDate),
      endDate: new Date(form.endDate),
      durationMinutes: Number(form.durationMinutes) || 60,
      capacity: Number(form.capacity) || 0,
      registrationDeadline: form.registrationDeadline ? new Date(form.registrationDeadline) : null,
      certificateEligible: Boolean(form.certificateEligible),
      tags: form.tagsString
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      prerequisites: form.prerequisitesString
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      speakers: form.speakers.filter((s) => s.name.trim()),
    };

    try {
      if (isEditing) {
        await updateEvent({ id, ...payload }).unwrap();
        navigate(`/events/${id}`);
      } else {
        const res = await createEvent(payload).unwrap();
        navigate(`/events/${res.data?._id || ''}`);
      }
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to save event.');
    }
  };

  if (isEditing && isLoadingEvent) {
    return (
      <div className="mx-auto max-w-3xl py-12 text-center text-ink-400">
        <Loader2 size={24} className="mx-auto animate-spin" />
        <p className="mt-2 text-xs">Loading event details...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back button */}
      <div>
        <Link
          to={isEditing ? `/events/${id}` : '/events'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:text-ink-400"
        >
          <ChevronLeft size={16} /> {isEditing ? 'Cancel Edit' : 'Back to Events'}
        </Link>
      </div>

      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 dark:bg-ink-900 sm:p-8">
        <div className="border-b border-ink-100 pb-4 dark:border-ink-800">
          <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white">
            {isEditing ? 'Edit Event Details' : 'Host a New Event / Webinar'}
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            Publish interactive webinars, hands-on workshops, hackathons, or campus summits.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white uppercase tracking-wider text-ink-400">
              1. Event Overview
            </h3>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Event Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Full-Stack Microservices Architecture & Redis Masterclass"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Format *
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                >
                  <option value="webinar">Webinar</option>
                  <option value="workshop">Workshop</option>
                  <option value="hackathon">Hackathon</option>
                  <option value="event">Conference / Event</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                >
                  <option value="technical">Technical Engineering</option>
                  <option value="career">Career Guidance</option>
                  <option value="ai_ml">AI & Machine Learning</option>
                  <option value="cloud">Cloud & DevOps</option>
                  <option value="design">UI/UX Design</option>
                  <option value="entrepreneurship">Entrepreneurship</option>
                  <option value="placement">Placement Prep</option>
                  <option value="other">General</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Mode *
                </label>
                <select
                  value={form.mode}
                  onChange={(e) => setForm((f) => ({ ...f, mode: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                >
                  <option value="online">Online (Virtual)</option>
                  <option value="offline">In-Person</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            {/* Banner URL */}
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Banner Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={form.bannerUrl}
                onChange={(e) => setForm((f) => ({ ...f, bannerUrl: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Detailed Description & Agenda *
              </label>
              <textarea
                required
                rows={5}
                placeholder="Explain the event goals, schedule, who should attend, and what participants will take away."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
              />
            </div>
          </div>

          {/* Schedule & Capacity */}
          <div className="space-y-4 border-t border-ink-100 pt-6 dark:border-ink-800">
            <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white uppercase tracking-wider text-ink-400">
              2. Schedule & Attendance Rules
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Start Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.startDate}
                  onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  End Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={form.endDate}
                  onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min="15"
                  value={form.durationMinutes}
                  onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Capacity Limit (0 for unlimited)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.capacity}
                  onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Registration Deadline
                </label>
                <input
                  type="datetime-local"
                  value={form.registrationDeadline}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, registrationDeadline: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>
            </div>

            {/* Venue or Virtual Meeting Link */}
            {form.mode !== 'offline' ? (
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Virtual Meeting Link (Leave empty to auto-generate Jitsi video room)
                </label>
                <input
                  type="url"
                  placeholder="https://meet.jit.si/... or Zoom/Google Meet link"
                  value={form.meetingLink}
                  onChange={(e) => setForm((f) => ({ ...f, meetingLink: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>
            ) : null}

            {form.mode !== 'online' ? (
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Physical Venue / Hall Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Main Auditorium, Block C, State Technical University"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>
            ) : null}

            {/* Certificate Eligible Toggle */}
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
              <input
                type="checkbox"
                id="certEligible"
                checked={form.certificateEligible}
                onChange={(e) => setForm((f) => ({ ...f, certificateEligible: e.target.checked }))}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <label htmlFor="certEligible" className="cursor-pointer text-xs">
                <span className="font-bold text-amber-900 dark:text-amber-300">
                  Issue Verifiable Participation Certificates
                </span>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-400">
                  Participants marked as "Attended" will automatically qualify for an official credential.
                </p>
              </label>
            </div>
          </div>

          {/* Speakers */}
          <div className="space-y-4 border-t border-ink-100 pt-6 dark:border-ink-800">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white uppercase tracking-wider text-ink-400">
                3. Speakers & Facilitators
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={addSpeaker}>
                <Plus size={14} className="mr-1 inline" /> Add Speaker
              </Button>
            </div>

            {form.speakers.map((spk, idx) => (
              <div
                key={idx}
                className="relative rounded-2xl border border-ink-100 bg-ink-50/30 p-4 dark:border-ink-800 dark:bg-ink-800/20"
              >
                {form.speakers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSpeaker(idx)}
                    className="absolute right-3 top-3 text-ink-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 dark:text-ink-400">
                      Speaker Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Dr. Jane Doe"
                      value={spk.name}
                      onChange={(e) => handleSpeakerChange(idx, 'name', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 dark:text-ink-400">
                      Job Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Staff Software Engineer"
                      value={spk.title}
                      onChange={(e) => handleSpeakerChange(idx, 'title', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-ink-600 dark:text-ink-400">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Nimbus Technologies"
                      value={spk.company}
                      onChange={(e) => handleSpeakerChange(idx, 'company', e.target.value)}
                      className="mt-1 w-full rounded-xl border border-ink-100 bg-paper p-2 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Tags & Prerequisites */}
          <div className="space-y-4 border-t border-ink-100 pt-6 dark:border-ink-800">
            <h3 className="font-display text-sm font-bold text-ink-900 dark:text-white uppercase tracking-wider text-ink-400">
              4. Additional Details
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Tags & Skills (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="React, Redis, Microservices, System Architecture"
                  value={form.tagsString}
                  onChange={(e) => setForm((f) => ({ ...f, tagsString: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                  Prerequisites (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="Basic JavaScript, Laptop with Node.js installed"
                  value={form.prerequisitesString}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, prerequisitesString: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-xl border border-ink-100 bg-paper p-3 text-xs outline-none focus:border-accent-500 dark:border-ink-800 dark:bg-ink-900"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 border-t border-ink-100 pt-6 dark:border-ink-800">
            <Link to="/events">
              <Button type="button" variant="ghost" size="sm">
                Cancel
              </Button>
            </Link>

            <Button
              type="submit"
              variant="accent"
              disabled={isCreating || isUpdating}
              className="inline-flex items-center gap-1.5 shadow-sm"
            >
              {(isCreating || isUpdating) && <Loader2 size={15} className="animate-spin" />}
              {isEditing ? 'Save Changes' : 'Publish Event'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
