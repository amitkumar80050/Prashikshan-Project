import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  Sparkles,
  UserCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  Share2,
} from 'lucide-react';
import Button from '../../../components/Button';
import ConnectionRequestModal from './ConnectionRequestModal';

export default function DirectoryCard({ profile, onConnectSuccess }) {
  const [connectModalOpen, setConnectModalOpen] = useState(false);

  if (!profile) return null;
  const user = profile.user || {};
  const college = profile.college || {};

  const fullName = `${user.firstName || 'Alumni'} ${user.lastName || ''}`.trim();
  const avatarUrl = user.profile?.avatar;

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-ink-100 bg-paper p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-300 hover:shadow-lg dark:border-ink-800 dark:hover:border-accent-700">
      {/* Top Banner Ribbon for Featured */}
      {profile.featured && (
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
          <Sparkles size={11} /> Featured Leader
        </div>
      )}

      <div>
        {/* Avatar & Header */}
        <div className="flex items-start gap-4">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={fullName}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-ink-100 dark:ring-ink-800 shadow-sm"
              />
            ) : (
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-accent-600 to-indigo-700 font-display text-lg font-black text-white shadow-sm">
                {user.firstName?.[0] || 'A'}
                {user.lastName?.[0] || ''}
              </div>
            )}
            {profile.isVerified && (
              <div
                className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-accent-600 text-white shadow-sm ring-2 ring-paper dark:ring-ink-900"
                title="Verified Alumni"
              >
                <ShieldCheck size={12} />
              </div>
            )}
          </div>

          <div className="flex-1 pr-12">
            <h3 className="font-display text-base font-bold text-ink-900 dark:text-white line-clamp-1">
              {fullName}
            </h3>

            {profile.currentDesignation && profile.currentCompany ? (
              <p className="mt-0.5 text-xs font-semibold text-accent-600 dark:text-accent-400 line-clamp-1 flex items-center gap-1">
                <Briefcase size={12} />
                {profile.currentDesignation} at {profile.currentCompany}
              </p>
            ) : profile.currentCompany ? (
              <p className="mt-0.5 text-xs font-semibold text-accent-600 dark:text-accent-400 line-clamp-1 flex items-center gap-1">
                <Building2 size={12} />
                {profile.currentCompany}
              </p>
            ) : null}

            <p className="mt-1 text-[11px] text-ink-500 line-clamp-1 flex items-center gap-1">
              <GraduationCap size={12} />
              Class of {profile.graduationYear || 'Alum'} • {college.name || 'Prashikshan Institute'}
            </p>
          </div>
        </div>

        {/* Bio / Headline snippet */}
        {(profile.headline || profile.bio) && (
          <p className="mt-3.5 text-xs text-ink-600 dark:text-ink-300 line-clamp-2 leading-relaxed">
            {profile.headline || profile.bio}
          </p>
        )}

        {/* Badges: Mentorship & Referrals */}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {profile.mentorshipAvailable && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
              <UserCheck size={11} /> Mentorship Open
            </span>
          )}

          {profile.referralsAvailable && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40">
              <Sparkles size={11} /> Gives Referrals
            </span>
          )}

          {profile.industry && (
            <span className="rounded-lg bg-ink-100 px-2 py-0.5 text-[10px] font-semibold text-ink-600 dark:bg-ink-800 dark:text-ink-300">
              {profile.industry}
            </span>
          )}
        </div>

        {/* Top Skills */}
        {profile.skills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {profile.skills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="rounded-md bg-paper border border-ink-200/60 px-2 py-0.5 text-[10px] font-medium text-ink-700 dark:bg-ink-800/50 dark:border-ink-700 dark:text-ink-200"
              >
                {skill}
              </span>
            ))}
            {profile.skills.length > 3 && (
              <span className="text-[10px] text-ink-400 self-center pl-1">
                +{profile.skills.length - 3} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Actions Footer */}
      <div className="mt-6 border-t border-ink-100 pt-4 dark:border-ink-800 flex items-center justify-between gap-2">
        <Link
          to={`/alumni/${profile._id}`}
          className="text-xs font-bold text-ink-600 hover:text-ink-900 dark:text-ink-400 dark:hover:text-white transition flex items-center gap-1"
        >
          View Profile <ArrowRight size={13} />
        </Link>

        <Button
          variant="accent"
          size="sm"
          onClick={() => setConnectModalOpen(true)}
          className="text-xs"
        >
          Connect
        </Button>
      </div>

      {/* Connection Request Modal */}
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
