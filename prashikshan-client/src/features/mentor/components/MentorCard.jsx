import { Link } from 'react-router-dom';
import { Star, Clock3, Award, Calendar, Send, ExternalLink, Building2 } from 'lucide-react';
import Button from '../../../components/Button';

export default function MentorCard({ mentor, onRequest, onBook, currentUserId }) {
  const user = mentor.user || {};
  const isSelf = String(user._id) === String(currentUserId);
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Mentor';
  const initials = `${user.firstName?.[0] || 'M'}${user.lastName?.[0] || ''}`.toUpperCase();
  const rating = Number(mentor.rating || 0).toFixed(1);
  const reviewCount = mentor.totalReviews || 0;
  const isAvailable = mentor.isAvailable !== false;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-ink-100 bg-paper p-5 shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl">
      <div>
        {/* Header: Avatar, Name, Rating */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {user.profile?.avatar ? (
              <img
                src={user.profile.avatar}
                alt={fullName}
                className="h-13 w-13 shrink-0 rounded-2xl object-cover ring-2 ring-violet-100"
              />
            ) : (
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 font-display text-base font-bold text-white shadow-sm">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <Link
                to={`/mentors/${mentor._id}`}
                className="group-hover:text-violet-700 transition"
              >
                <h3 className="font-display text-base font-semibold text-ink-900 truncate">
                  {fullName}
                </h3>
              </Link>
              <p className="text-xs text-ink-600 truncate font-medium">
                {mentor.designation || mentor.department || 'Industry Mentor'}
              </p>
              {mentor.company?.name && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-400">
                  <Building2 size={11} /> {mentor.company.name}
                </p>
              )}
            </div>
          </div>

          <Link
            to={`/mentors/${mentor._id}/reviews`}
            className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200/50 hover:bg-amber-100 transition"
            title="View student reviews and ratings"
          >
            <Star size={13} className="text-amber-500 fill-amber-500" />
            <span>{rating}</span>
            <span className="text-[10px] text-amber-600 font-normal">({reviewCount})</span>
          </Link>
        </div>

        {/* Bio */}
        <p className="mt-3.5 line-clamp-2 min-h-[38px] text-xs leading-relaxed text-ink-600">
          {mentor.bio || 'Experienced industry mentor dedicated to student coaching, project feedback, and career growth.'}
        </p>

        {/* Expertise tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(mentor.expertise || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700"
            >
              {skill}
            </span>
          ))}
          {(mentor.expertise || []).length > 4 && (
            <span className="rounded-full bg-ink-50 px-2 py-0.5 text-[10px] font-medium text-ink-500">
              +{mentor.expertise.length - 4} more
            </span>
          )}
        </div>

        {/* Experience & Availability meta */}
        <div className="mt-4 flex items-center justify-between border-t border-ink-50 pt-3 text-[11px] text-ink-500">
          <span className="flex items-center gap-1">
            <Award size={13} className="text-violet-600" />
            <strong>{mentor.experienceYears || 0}+</strong> years exp
          </span>
          <span className="flex items-center gap-1">
            <Clock3 size={13} className={isAvailable ? 'text-teal-600' : 'text-ink-400'} />
            {isAvailable ? (
              <span className="text-teal-700 font-medium">Slots available</span>
            ) : (
              <span className="text-ink-400">Currently booked</span>
            )}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex items-center gap-2 pt-2 border-t border-ink-50">
        <Link
          to={`/mentors/${mentor._id}`}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-ink-200 bg-white py-2 text-xs font-semibold text-ink-700 hover:bg-ink-50 hover:text-ink-900 transition"
        >
          View Profile <ExternalLink size={12} />
        </Link>
        {!isSelf && (
          <>
            {onBook && (
              <Button
                variant="accent"
                className="py-2 px-3 text-xs"
                onClick={() => onBook(mentor)}
              >
                <Calendar size={13} /> Book
              </Button>
            )}
            {onRequest && (
              <button
                type="button"
                onClick={() => onRequest(mentor)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-violet-200 bg-violet-50 py-2 px-3 text-xs font-semibold text-violet-700 hover:bg-violet-100 transition"
              >
                <Send size={12} /> Connect
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
