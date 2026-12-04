import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  MapPin,
  Mail,
  Phone,
  Linkedin,
  Github,
  Globe,
  Twitter,
  UserCheck,
  Sparkles,
  ShieldCheck,
  Lock,
  Eye,
  CheckCircle2,
  Clock,
  MessageSquare,
  Send,
} from 'lucide-react';
import Button from '../../../components/Button';
import ConnectionRequestModal from './ConnectionRequestModal';

export default function ProfileCard({
  profile,
  currentUser,
  connectionStatus = 'none',
  onConnectSuccess,
}) {
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  if (!profile) return null;
  const user = profile.user || {};
  const college = profile.college || {};

  const fullName = `${user.firstName || 'Alumni'} ${user.lastName || ''}`.trim();
  const avatarUrl = user.profile?.avatar;
  const isSelf = currentUser && user._id === currentUser._id;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 sm:p-8">
      {/* Background Subtle Gradient */}
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        {/* Left Side: Avatar & Details */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <div className="relative shrink-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="h-24 w-24 rounded-3xl object-cover ring-4 ring-ink-100 dark:ring-ink-800 shadow-md"
              />
            ) : (
              <div className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-accent-600 to-indigo-700 font-display text-2xl font-black text-white shadow-md">
                {user.firstName?.[0] || 'A'}
                {user.lastName?.[0] || ''}
              </div>
            )}
            {profile.isVerified && (
              <div
                className="absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-full bg-accent-600 text-white shadow-md ring-4 ring-paper dark:ring-ink-900"
                title="Verified Alumnus"
              >
                <ShieldCheck size={16} />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-black text-ink-900 dark:text-white sm:text-3xl">
                {fullName}
              </h1>

              {/* Visibility Badge (Visible to owner or admins) */}
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  profile.visibility === 'public'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : profile.visibility === 'college_only'
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                    : profile.visibility === 'connections_only'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                }`}
              >
                {profile.visibility?.replace('_', ' ')}
              </span>
            </div>

            {profile.headline && (
              <p className="text-sm font-semibold text-accent-600 dark:text-accent-400">
                {profile.headline}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-600 dark:text-ink-400">
              {profile.currentDesignation && profile.currentCompany && (
                <span className="flex items-center gap-1.5 font-medium text-ink-800 dark:text-ink-200">
                  <Building2 size={13} className="text-accent-500" />
                  {profile.currentDesignation} at {profile.currentCompany}
                </span>
              )}

              <span className="flex items-center gap-1.5">
                <GraduationCap size={13} className="text-accent-500" />
                {profile.degree} (Class of {profile.graduationYear}) • {college.name}
              </span>

              {profile.location?.city && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={13} className="text-accent-500" />
                  {profile.location.city}, {profile.location.country || 'India'}
                </span>
              )}
            </div>

            {/* Contact details (Only if visible / authorized) */}
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink-500">
              {user.email ? (
                <a
                  href={`mailto:${user.email}`}
                  className="flex items-center gap-1.5 hover:text-accent-600 transition"
                >
                  <Mail size={13} /> {user.email}
                </a>
              ) : (
                <span className="flex items-center gap-1 text-[11px] text-ink-400">
                  <Lock size={11} /> Email hidden by privacy
                </span>
              )}

              {user.phone && (
                <a
                  href={`tel:${user.phone}`}
                  className="flex items-center gap-1.5 hover:text-accent-600 transition"
                >
                  <Phone size={13} /> {user.phone}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right Side: Action Buttons */}
        <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2.5 shrink-0">
          {isSelf ? (
            <Link to="/alumni/profile/edit">
              <Button variant="secondary" size="sm" className="text-xs">
                Edit My Profile
              </Button>
            </Link>
          ) : (
            <>
              {connectionStatus === 'accepted' ? (
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 size={14} /> Connected
                </div>
              ) : connectionStatus === 'pending_sent' ? (
                <div className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <Clock size={14} /> Request Pending
                </div>
              ) : (
                <Button
                  variant="accent"
                  size="sm"
                  onClick={() => setConnectModalOpen(true)}
                  className="text-xs flex items-center gap-1.5"
                >
                  <UserCheck size={14} /> Connect
                </Button>
              )}

              {/* Message link if connected */}
              {connectionStatus === 'accepted' && (
                <Link to="/chat">
                  <Button variant="ghost" size="sm" className="text-xs flex items-center gap-1.5">
                    <MessageSquare size={14} /> Message
                  </Button>
                </Link>
              )}

              {profile.referralsAvailable && (
                <Link to="/alumni/referrals">
                  <Button variant="secondary" size="sm" className="text-xs flex items-center gap-1.5">
                    <Sparkles size={14} /> View Referrals
                  </Button>
                </Link>
              )}
            </>
          )}

          {/* Social Links */}
          <div className="flex items-center gap-2 pt-2">
            {profile.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-8 w-8 place-items-center rounded-xl border border-ink-200 bg-paper text-ink-600 hover:border-accent-500 hover:text-accent-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 transition shadow-sm"
                title="LinkedIn"
              >
                <Linkedin size={14} />
              </a>
            )}
            {profile.githubUrl && (
              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-8 w-8 place-items-center rounded-xl border border-ink-200 bg-paper text-ink-600 hover:border-accent-500 hover:text-accent-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 transition shadow-sm"
                title="GitHub"
              >
                <Github size={14} />
              </a>
            )}
            {profile.portfolioUrl && (
              <a
                href={profile.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="grid h-8 w-8 place-items-center rounded-xl border border-ink-200 bg-paper text-ink-600 hover:border-accent-500 hover:text-accent-600 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-300 transition shadow-sm"
                title="Portfolio Website"
              >
                <Globe size={14} />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Connection Modal */}
      <ConnectionRequestModal
        open={connectModalOpen}
        onClose={() => setConnectModalOpen(false)}
        alumniUser={user}
        alumniProfile={profile}
        onSuccess={() => {
          setConnectModalOpen(false);
          if (onConnectSuccess) onConnectSuccess();
        }}
      />
    </div>
  );
}
