import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Sparkles,
  ChevronLeft,
  Calendar,
  Users,
  Award,
  Sliders,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Trophy,
} from 'lucide-react';
import Button from '../../components/Button';
import {
  useGetHackathonByIdQuery,
  useCreateHackathonMutation,
  useUpdateHackathonMutation,
} from './hackathonsApi';

export default function HackathonFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const { data: existingData, isLoading: isLoadingExisting } = useGetHackathonByIdQuery(id, {
    skip: !isEditMode,
  });

  const [createHackathon, { isLoading: isCreating }] = useCreateHackathonMutation();
  const [updateHackathon, { isLoading: isUpdating }] = useUpdateHackathonMutation();

  const [form, setForm] = useState({
    title: '',
    tagline: '',
    description: '',
    coverImage: '',
    mode: 'online',
    venue: '',
    minTeamSize: 1,
    maxTeamSize: 4,
    totalPrizePool: '₹1,50,000 INR',
    registrationStart: '',
    registrationDeadline: '',
    hackathonStart: '',
    hackathonEnd: '',
    submissionDeadline: '',
    resultsDate: '',
    rules: '',
    tracks: ['AI & Machine Learning', 'Web3 & Blockchain', 'Open Innovation'],
    prizes: [
      { rank: 1, title: 'Grand Winner', amount: 75000, currency: 'INR', perks: 'Fast-track interview & cloud credits' },
      { rank: 2, title: '1st Runner Up', amount: 50000, currency: 'INR', perks: 'Mentorship session & merch' },
      { rank: 3, title: '2nd Runner Up', amount: 25000, currency: 'INR', perks: 'Digital credentials & subscription' },
    ],
    judgingCriteria: [
      { name: 'Innovation & Impact', weight: 30, maxScore: 10, description: 'Originality of concept and problem-solving impact' },
      { name: 'Technical Execution', weight: 30, maxScore: 10, description: 'Code quality, architecture, and technology depth' },
      { name: 'UI/UX & Usability', weight: 20, maxScore: 10, description: 'Intuitiveness and visual polish of the prototype' },
      { name: 'Presentation & Pitch', weight: 20, maxScore: 10, description: 'Clarity of the demo video and slide deck walkthrough' },
    ],
  });

  const [trackInput, setTrackInput] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Pre-fill if editing
  useEffect(() => {
    if (existingData?.data) {
      const h = existingData.data;
      const formatDateForInput = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toISOString().slice(0, 16);
      };

      setForm({
        title: h.title || '',
        tagline: h.tagline || '',
        description: h.description || '',
        coverImage: h.coverImage || '',
        mode: h.mode || 'online',
        venue: h.venue || '',
        minTeamSize: h.minTeamSize || 1,
        maxTeamSize: h.maxTeamSize || 4,
        totalPrizePool: h.totalPrizePool || '',
        registrationStart: formatDateForInput(h.registrationStart),
        registrationDeadline: formatDateForInput(h.registrationDeadline),
        hackathonStart: formatDateForInput(h.hackathonStart),
        hackathonEnd: formatDateForInput(h.hackathonEnd),
        submissionDeadline: formatDateForInput(h.submissionDeadline),
        resultsDate: formatDateForInput(h.resultsDate),
        rules: h.rules || '',
        tracks: h.tracks?.length ? h.tracks : ['Open Innovation'],
        prizes: h.prizes?.length ? h.prizes : [],
        judgingCriteria: h.judgingCriteria?.length ? h.judgingCriteria : [],
      });
    }
  }, [existingData]);

  // Set default initial dates for create mode
  useEffect(() => {
    if (!isEditMode) {
      const now = new Date();
      const inDays = (days) => {
        const d = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        return d.toISOString().slice(0, 16);
      };

      setForm((prev) => ({
        ...prev,
        registrationStart: inDays(0),
        registrationDeadline: inDays(7),
        hackathonStart: inDays(8),
        hackathonEnd: inDays(10),
        submissionDeadline: inDays(10),
        resultsDate: inDays(12),
      }));
    }
  }, [isEditMode]);

  const handleAddTrack = () => {
    if (!trackInput.trim()) return;
    if (!form.tracks.includes(trackInput.trim())) {
      setForm({ ...form, tracks: [...form.tracks, trackInput.trim()] });
    }
    setTrackInput('');
  };

  const handleRemoveTrack = (trackToRemove) => {
    setForm({ ...form, tracks: form.tracks.filter((t) => t !== trackToRemove) });
  };

  const handleAddPrize = () => {
    const nextRank = form.prizes.length + 1;
    setForm({
      ...form,
      prizes: [
        ...form.prizes,
        { rank: nextRank, title: `Track Special #${nextRank}`, amount: 10000, currency: 'INR', perks: '' },
      ],
    });
  };

  const handleRemovePrize = (index) => {
    setForm({
      ...form,
      prizes: form.prizes.filter((_, idx) => idx !== index),
    });
  };

  const handlePrizeChange = (index, field, value) => {
    const updated = [...form.prizes];
    updated[index][field] = field === 'rank' || field === 'amount' ? Number(value) : value;
    setForm({ ...form, prizes: updated });
  };

  const handleAddCriterion = () => {
    setForm({
      ...form,
      judgingCriteria: [
        ...form.judgingCriteria,
        { name: 'Criterion Name', weight: 20, maxScore: 10, description: '' },
      ],
    });
  };

  const handleRemoveCriterion = (index) => {
    setForm({
      ...form,
      judgingCriteria: form.judgingCriteria.filter((_, idx) => idx !== index),
    });
  };

  const handleCriterionChange = (index, field, value) => {
    const updated = [...form.judgingCriteria];
    updated[index][field] = field === 'weight' || field === 'maxScore' ? Number(value) : value;
    setForm({ ...form, judgingCriteria: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Validate weights sum
    const totalWeight = form.judgingCriteria.reduce((sum, c) => sum + (Number(c.weight) || 0), 0);
    if (totalWeight !== 100) {
      setErrorMsg(`Judging criteria weights must sum up to 100%. Current sum: ${totalWeight}%`);
      return;
    }

    try {
      if (isEditMode) {
        await updateHackathon({ id, ...form }).unwrap();
        setSuccessMsg('Hackathon updated successfully!');
      } else {
        const res = await createHackathon(form).unwrap();
        setSuccessMsg('Hackathon launched successfully!');
        setTimeout(() => {
          navigate(`/hackathons/${res.data._id}`);
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to save hackathon.');
    }
  };

  if (isEditMode && isLoadingExisting) {
    return (
      <div className="mx-auto max-w-4xl py-12 text-center text-xs text-ink-500">
        Loading hackathon settings...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to={isEditMode ? `/hackathons/${id}` : '/hackathons'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          {isEditMode ? 'Back to Hackathon' : 'Back to Hackathons'}
        </Link>
      </div>

      {/* Header */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-600 text-white shadow-md">
            <Sparkles size={22} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              {isEditMode ? 'Edit Hackathon' : 'Create a Hackathon'}
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              Configure problem statement tracks, team constraints, milestones, prizes, and evaluation rubrics.
            </p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            1. Basic Information
          </h3>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Hackathon Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. AI Innovation Sprint 2026"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Tagline / Subtitle
            </label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g. Build cutting-edge autonomous agents for sustainable smart cities"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Description & Vision *
            </label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe background, goals, eligibility, and expected outcomes..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Mode
              </label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              >
                <option value="online">Online (Virtual)</option>
                <option value="offline">In-Person (On-Site)</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Venue / Platform Link
              </label>
              <input
                type="text"
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="e.g. Discord / Google Meet / Campus Hall A"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Total Prize Pool Label
              </label>
              <input
                type="text"
                value={form.totalPrizePool}
                onChange={(e) => setForm({ ...form, totalPrizePool: e.target.value })}
                placeholder="e.g. ₹2,00,000 INR"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Min Team Size
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={form.minTeamSize}
                onChange={(e) => setForm({ ...form, minTeamSize: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Max Team Size
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={form.maxTeamSize}
                onChange={(e) => setForm({ ...form, maxTeamSize: Number(e.target.value) })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Cover Image URL (Optional)
            </label>
            <input
              type="url"
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              placeholder="https://images.unsplash.com/..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        {/* Timeline & Deadlines */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            2. Key Milestones & Deadlines
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Registration Opens *
              </label>
              <input
                type="datetime-local"
                required
                value={form.registrationStart}
                onChange={(e) => setForm({ ...form, registrationStart: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Registration Closes *
              </label>
              <input
                type="datetime-local"
                required
                value={form.registrationDeadline}
                onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Hackathon Start (Hacking Begins) *
              </label>
              <input
                type="datetime-local"
                required
                value={form.hackathonStart}
                onChange={(e) => setForm({ ...form, hackathonStart: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Submission Deadline (Strict Lock) *
              </label>
              <input
                type="datetime-local"
                required
                value={form.submissionDeadline}
                onChange={(e) => setForm({ ...form, submissionDeadline: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Hackathon End Date *
              </label>
              <input
                type="datetime-local"
                required
                value={form.hackathonEnd}
                onChange={(e) => setForm({ ...form, hackathonEnd: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Results Announcement Date *
              </label>
              <input
                type="datetime-local"
                required
                value={form.resultsDate}
                onChange={(e) => setForm({ ...form, resultsDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>
        </div>

        {/* Tracks */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            3. Innovation Tracks
          </h3>

          <div className="flex gap-2">
            <input
              type="text"
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTrack();
                }
              }}
              placeholder="e.g. Generative AI, EdTech, CyberSecurity..."
              className="flex-1 rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
            <Button variant="secondary" size="sm" type="button" onClick={handleAddTrack}>
              Add Track
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {form.tracks.map((track, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 rounded-xl border border-accent-200 bg-accent-50 px-3 py-1 text-xs font-bold text-accent-800 dark:border-accent-800 dark:bg-accent-950/40 dark:text-accent-300"
              >
                {track}
                <button
                  type="button"
                  onClick={() => handleRemoveTrack(track)}
                  className="hover:text-red-600"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Judging Criteria Rubric */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
                4. Evaluation Criteria & Rubric
              </h3>
              <p className="text-[11px] text-ink-500">
                Weights must total exactly 100%. Judges will use these exact criteria to evaluate submissions.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={handleAddCriterion}
              className="text-xs flex items-center gap-1"
            >
              <Plus size={13} /> Add Criterion
            </Button>
          </div>

          <div className="space-y-3">
            {form.judgingCriteria.map((crit, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/40 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Name</label>
                  <input
                    type="text"
                    required
                    value={crit.name}
                    onChange={(e) => handleCriterionChange(idx, 'name', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Weight (%)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={crit.weight}
                    onChange={(e) => handleCriterionChange(idx, 'weight', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Description</label>
                  <input
                    type="text"
                    value={crit.description}
                    onChange={(e) => handleCriterionChange(idx, 'description', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-1 flex items-end justify-center pb-1">
                  <button
                    type="button"
                    onClick={() => handleRemoveCriterion(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prizes */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
              5. Prizes & Perks
            </h3>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={handleAddPrize}
              className="text-xs flex items-center gap-1"
            >
              <Plus size={13} /> Add Prize Tier
            </Button>
          </div>

          <div className="space-y-3">
            {form.prizes.map((prize, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/40 sm:grid-cols-12"
              >
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Rank #</label>
                  <input
                    type="number"
                    min="1"
                    value={prize.rank}
                    onChange={(e) => handlePrizeChange(idx, 'rank', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Title</label>
                  <input
                    type="text"
                    value={prize.title}
                    onChange={(e) => handlePrizeChange(idx, 'title', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Amount (INR)</label>
                  <input
                    type="number"
                    value={prize.amount}
                    onChange={(e) => handlePrizeChange(idx, 'amount', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold uppercase text-ink-400">Perks</label>
                  <input
                    type="text"
                    value={prize.perks}
                    onChange={(e) => handlePrizeChange(idx, 'perks', e.target.value)}
                    className="mt-1 w-full rounded-lg border border-ink-200 bg-paper px-2.5 py-1.5 text-xs dark:border-ink-700 dark:bg-ink-800"
                  />
                </div>

                <div className="sm:col-span-1 flex items-end justify-center pb-1">
                  <button
                    type="button"
                    onClick={() => handleRemovePrize(idx)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rules */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            6. Rules & Conduct Guidelines
          </h3>
          <textarea
            rows={4}
            value={form.rules}
            onChange={(e) => setForm({ ...form, rules: e.target.value })}
            placeholder="Rules on code plagiarism, open source library usage, demo video length..."
            className="w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3 pt-4">
          <Link to={isEditMode ? `/hackathons/${id}` : '/hackathons'}>
            <Button variant="ghost" size="md">
              Cancel
            </Button>
          </Link>
          <Button
            variant="accent"
            size="md"
            type="submit"
            disabled={isCreating || isUpdating}
            className="px-8 shadow-md"
          >
            {isCreating || isUpdating
              ? 'Saving Hackathon...'
              : isEditMode
              ? 'Update Hackathon'
              : 'Launch Hackathon'}
          </Button>
        </div>
      </form>
    </div>
  );
}
