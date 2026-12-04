import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  Lock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Building2,
  GraduationCap,
  Briefcase,
  UserCheck,
} from 'lucide-react';
import Button from '../../components/Button';
import { useGetMyAlumniProfileQuery, useUpdateMyAlumniProfileMutation } from './alumniApi';

export default function AlumniProfileEditPage() {
  const navigate = useNavigate();
  const { data: profileData, isLoading } = useGetMyAlumniProfileQuery();
  const [updateProfile, { isLoading: isUpdating }] = useUpdateMyAlumniProfileMutation();

  const profile = profileData?.data;

  const [form, setForm] = useState({
    currentCompany: '',
    currentDesignation: '',
    industry: 'Technology & Software',
    experienceYears: 2,
    locationCity: '',
    locationCountry: 'India',
    headline: '',
    bio: '',
    degree: 'B.Tech Computer Science & Engineering',
    department: 'Computer Science',
    graduationYear: 2022,
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    twitterUrl: '',
    mentorshipAvailable: true,
    mentorshipTopicsString: '',
    referralsAvailable: true,
    visibility: 'public',
    showEmail: false,
    showPhone: false,
  });

  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (profile) {
      setForm({
        currentCompany: profile.currentCompany || '',
        currentDesignation: profile.currentDesignation || '',
        industry: profile.industry || 'Technology & Software',
        experienceYears: profile.experienceYears || 2,
        locationCity: profile.location?.city || '',
        locationCountry: profile.location?.country || 'India',
        headline: profile.headline || '',
        bio: profile.bio || '',
        degree: profile.degree || 'B.Tech Computer Science & Engineering',
        department: profile.department || 'Computer Science',
        graduationYear: profile.graduationYear || 2022,
        linkedinUrl: profile.linkedinUrl || '',
        githubUrl: profile.githubUrl || '',
        portfolioUrl: profile.portfolioUrl || '',
        twitterUrl: profile.twitterUrl || '',
        mentorshipAvailable: profile.mentorshipAvailable !== false,
        mentorshipTopicsString: (profile.mentorshipTopics || []).join(', '),
        referralsAvailable: profile.referralsAvailable !== false,
        visibility: profile.visibility || 'public',
        showEmail: Boolean(profile.showEmail),
        showPhone: Boolean(profile.showPhone),
      });
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    try {
      const payload = {
        currentCompany: form.currentCompany,
        currentDesignation: form.currentDesignation,
        industry: form.industry,
        experienceYears: Number(form.experienceYears) || 0,
        location: {
          city: form.locationCity,
          country: form.locationCountry,
        },
        headline: form.headline,
        bio: form.bio,
        degree: form.degree,
        department: form.department,
        graduationYear: Number(form.graduationYear),
        linkedinUrl: form.linkedinUrl,
        githubUrl: form.githubUrl,
        portfolioUrl: form.portfolioUrl,
        twitterUrl: form.twitterUrl,
        mentorshipAvailable: form.mentorshipAvailable,
        mentorshipTopics: form.mentorshipTopicsString
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        referralsAvailable: form.referralsAvailable,
        visibility: form.visibility,
        showEmail: form.showEmail,
        showPhone: form.showPhone,
      };

      await updateProfile(payload).unwrap();
      setFeedback({
        type: 'success',
        text: 'Alumni profile and privacy preferences updated successfully!',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.data?.message || 'Failed to update profile settings.',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 py-8">
        <div className="h-44 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="h-96 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-16">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to={profile ? `/alumni/${profile._id}` : '/alumni'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Profile
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent-600 text-white shadow-md">
            <Sparkles size={22} />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
              Alumni Profile & Privacy Settings
            </h1>
            <p className="mt-1 text-xs text-ink-500">
              Control your visibility across the platform, update current company experience, and manage mentorship & referral availability.
            </p>
          </div>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl border p-4 text-xs font-medium flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Privacy & Visibility Settings (CRITICAL) */}
        <div className="rounded-3xl border border-accent-200 bg-accent-50/40 p-6 shadow-card dark:border-accent-900/50 dark:bg-accent-950/20 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-accent-600 dark:text-accent-400" />
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
              1. Profile Visibility & Privacy Settings
            </h3>
          </div>
          <p className="text-xs text-ink-500">
            Control who can discover and view your full alumni profile across the platform.
          </p>

          <div>
            <label className="block text-xs font-bold text-ink-700 dark:text-ink-300">
              Profile Visibility Level *
            </label>
            <select
              value={form.visibility}
              onChange={(e) => setForm({ ...form, visibility: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-ink-200 bg-paper px-3 py-2 text-xs font-semibold outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            >
              <option value="public">
                🌐 Public — Visible to all verified students, alumni, and employers on Prashikshan
              </option>
              <option value="college_only">
                🏫 College Only — Visible strictly to students and faculty from my institution
              </option>
              <option value="connections_only">
                🤝 Connections Only — Full profile details only accessible to accepted 1-on-1 connections
              </option>
              <option value="private">
                🔒 Private — Hide profile completely from directory searches and public views
              </option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-paper p-3.5 dark:border-ink-800 dark:bg-ink-800/80 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showEmail}
                onChange={(e) => setForm({ ...form, showEmail: e.target.checked })}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <div>
                <span className="block text-xs font-bold text-ink-800 dark:text-ink-200">
                  Show Email Publicly
                </span>
                <span className="block text-[11px] text-ink-500">
                  Allow viewers to see your email address
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-paper p-3.5 dark:border-ink-800 dark:bg-ink-800/80 cursor-pointer">
              <input
                type="checkbox"
                checked={form.showPhone}
                onChange={(e) => setForm({ ...form, showPhone: e.target.checked })}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <div>
                <span className="block text-xs font-bold text-ink-800 dark:text-ink-200">
                  Show Phone Publicly
                </span>
                <span className="block text-[11px] text-ink-500">
                  Allow viewers to see your phone number
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Section 2: Current Work Experience */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white flex items-center gap-2">
            <Building2 size={16} className="text-accent-500" /> 2. Current Professional Role
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Current Company / Organization *
              </label>
              <input
                type="text"
                required
                value={form.currentCompany}
                onChange={(e) => setForm({ ...form, currentCompany: e.target.value })}
                placeholder="e.g. Google, Microsoft, Stripe"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Designation / Job Title *
              </label>
              <input
                type="text"
                required
                value={form.currentDesignation}
                onChange={(e) => setForm({ ...form, currentDesignation: e.target.value })}
                placeholder="e.g. Senior Software Engineer"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Industry Sector
              </label>
              <input
                type="text"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                placeholder="e.g. Technology & Cloud"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Total Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                max="40"
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Current City
              </label>
              <input
                type="text"
                value={form.locationCity}
                onChange={(e) => setForm({ ...form, locationCity: e.target.value })}
                placeholder="e.g. Bengaluru, Hyderabad"
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Professional Headline
            </label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="e.g. Staff Engineer @ Stripe | Ex-Google | Distributed Systems Enthusiast"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Bio & Journey Overview
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Share your career path, technical passions, and what you love guiding students on..."
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        {/* Section 3: Mentorship & Referrals Availability */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white flex items-center gap-2">
            <UserCheck size={16} className="text-accent-500" /> 3. Mentorship & Job Referral Offerings
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/40 cursor-pointer">
              <input
                type="checkbox"
                checked={form.mentorshipAvailable}
                onChange={(e) => setForm({ ...form, mentorshipAvailable: e.target.checked })}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <div>
                <span className="block text-xs font-bold text-ink-800 dark:text-ink-200">
                  Open for 1-on-1 Mentorship
                </span>
                <span className="block text-[11px] text-ink-500">
                  Allow students to book mentorship sessions with you
                </span>
              </div>
            </label>

            <label className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-ink-50/50 p-4 dark:border-ink-800 dark:bg-ink-900/40 cursor-pointer">
              <input
                type="checkbox"
                checked={form.referralsAvailable}
                onChange={(e) => setForm({ ...form, referralsAvailable: e.target.checked })}
                className="h-4 w-4 rounded text-accent-600 focus:ring-accent-500"
              />
              <div>
                <span className="block text-xs font-bold text-ink-800 dark:text-ink-200">
                  Provide Job Referrals
                </span>
                <span className="block text-[11px] text-ink-500">
                  Show "Gives Referrals" badge and allow candidate requests
                </span>
              </div>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
              Mentorship Topics (comma separated)
            </label>
            <input
              type="text"
              value={form.mentorshipTopicsString}
              onChange={(e) => setForm({ ...form, mentorshipTopicsString: e.target.value })}
              placeholder="Resume Review, System Design, Mock Technical Interview, Career Growth"
              className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
            />
          </div>
        </div>

        {/* Section 4: Social & Professional Links */}
        <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-4">
          <h3 className="font-display text-base font-bold text-ink-900 dark:text-white">
            4. Professional Profile Links
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/..."
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                GitHub URL
              </label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-700 dark:text-ink-300">
                Personal Portfolio / Website
              </label>
              <input
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-ink-200 bg-paper px-3.5 py-2 text-xs outline-none focus:border-accent-500 dark:border-ink-700 dark:bg-ink-800"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4">
          <Link to={profile ? `/alumni/${profile._id}` : '/alumni'}>
            <Button variant="ghost" size="md">
              Cancel
            </Button>
          </Link>
          <Button variant="accent" size="md" type="submit" disabled={isUpdating} className="px-8 shadow-md">
            {isUpdating ? 'Saving...' : 'Save Profile & Privacy Settings'}
          </Button>
        </div>
      </form>
    </div>
  );
}
