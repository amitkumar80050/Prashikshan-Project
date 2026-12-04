import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ChevronLeft,
  Building2,
  GraduationCap,
  Sparkles,
  UserCheck,
  Award,
  AlertCircle,
  ShieldCheck,
  Lock,
  MessageSquare,
  BookOpen,
  Briefcase,
  ExternalLink,
} from 'lucide-react';
import Button from '../../components/Button';
import ProfileCard from './components/ProfileCard';
import ReferralCard from './components/ReferralCard';
import { useGetAlumniProfileByIdQuery, useGetAlumniReferralsQuery, useGetAlumniStoriesQuery } from './alumniApi';

export default function AlumniProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useSelector((state) => state.auth);

  const {
    data: profileData,
    isLoading: isProfileLoading,
    error: profileError,
    refetch,
  } = useGetAlumniProfileByIdQuery(id);

  const profile = profileData?.data;

  // Also query referrals posted by this alumni
  const { data: referralsData } = useGetAlumniReferralsQuery(
    { search: profile?.currentCompany },
    { skip: !profile }
  );
  // Also query stories
  const { data: storiesData } = useGetAlumniStoriesQuery({}, { skip: !profile });

  if (isProfileLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 py-8">
        <div className="h-64 animate-pulse rounded-3xl bg-ink-100 dark:bg-ink-800" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="md:col-span-2 h-72 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
          <div className="h-72 animate-pulse rounded-2xl bg-ink-100 dark:bg-ink-800" />
        </div>
      </div>
    );
  }

  // Handle visibility restriction (Acceptance Criteria: Visibility settings are respected everywhere)
  if (profileError) {
    const errorMsg =
      profileError.data?.message ||
      'This alumni profile is restricted according to the user privacy settings.';

    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 shadow-sm">
          <Lock size={32} />
        </div>
        <h2 className="mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">
          Restricted Profile Access
        </h2>
        <p className="mt-1 text-xs text-ink-500 leading-relaxed max-w-sm mx-auto">
          {errorMsg}
        </p>
        <Link to="/alumni" className="mt-5 inline-block">
          <Button variant="accent" size="sm">
            Back to Alumni Directory
          </Button>
        </Link>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <AlertCircle size={44} className="mx-auto text-amber-500" />
        <h2 className="mt-3 font-display text-lg font-bold text-ink-900 dark:text-white">
          Alumni Not Found
        </h2>
        <Link to="/alumni" className="mt-4 inline-block">
          <Button variant="accent" size="sm">
            Back to Directory
          </Button>
        </Link>
      </div>
    );
  }

  const alumniUser = profile.user || {};
  const college = profile.college || {};
  const isSelf = currentUser && alumniUser._id === currentUser._id;
  const connectionStatus = profile.connectionStatus || 'none';

  // Filter referrals authored by this alumni
  const myReferrals = (referralsData?.referrals || []).filter(
    (r) => r.alumni?._id === alumniUser._id || r.companyName === profile.currentCompany
  );

  // Filter stories authored by this alumni
  const myStories = (storiesData?.stories || []).filter(
    (s) => s.alumni?._id === alumniUser._id
  );

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/alumni"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 hover:text-ink-900 dark:hover:text-white transition"
        >
          <ChevronLeft size={16} />
          Back to Directory
        </Link>

        {isSelf && (
          <Link to="/alumni/profile/edit">
            <Button variant="secondary" size="sm" className="text-xs">
              Edit Profile Settings
            </Button>
          </Link>
        )}
      </div>

      {/* Main Profile Hero Card */}
      <ProfileCard
        profile={profile}
        currentUser={currentUser}
        connectionStatus={connectionStatus}
        onConnectSuccess={() => refetch()}
      />

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {/* Left Column: Bio, Skills, Experience */}
        <div className="md:col-span-2 space-y-6">
          {/* About / Bio */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
              About & Background
            </h3>
            <p className="text-xs leading-relaxed text-ink-700 dark:text-ink-200 whitespace-pre-line">
              {profile.bio ||
                'No detailed biography provided. Connect with this alumnus to learn more about their journey.'}
            </p>
          </div>

          {/* Core Skills & Expertise */}
          {profile.skills?.length > 0 && (
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Core Skills & Domain Expertise
              </h3>
              <div className="flex flex-wrap gap-2 pt-1">
                {profile.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="rounded-xl border border-accent-200/50 bg-accent-50/60 px-3 py-1.5 text-xs font-bold text-accent-800 dark:border-accent-900/40 dark:bg-accent-950/30 dark:text-accent-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Active Referral Openings Posted by this Alumni */}
          {myReferrals.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Job Referrals Offered at {profile.currentCompany} ({myReferrals.length})
              </h3>
              <div className="space-y-4">
                {myReferrals.map((referral) => (
                  <ReferralCard
                    key={referral._id}
                    referral={referral}
                    currentUser={currentUser}
                    onApplySuccess={() => refetch()}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Stories Published by this Alumni */}
          {myStories.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-ink-400">
                Career Insights & Articles ({myStories.length})
              </h3>
              <div className="space-y-3">
                {myStories.map((story) => (
                  <div
                    key={story._id}
                    className="rounded-2xl border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800 space-y-2"
                  >
                    <h4 className="font-display text-base font-bold text-ink-900 dark:text-white">
                      {story.title}
                    </h4>
                    <p className="text-xs text-ink-600 dark:text-ink-300 line-clamp-2">
                      {story.summary}
                    </p>
                    <div className="flex items-center justify-between pt-2 text-[11px] text-ink-400">
                      <span>Published {new Date(story.createdAt).toLocaleDateString()}</span>
                      <Link
                        to="/alumni/stories"
                        className="font-bold text-accent-600 hover:underline dark:text-accent-400"
                      >
                        Read Full Story &rarr;
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Mentorship Offerings & Education */}
        <div className="space-y-6">
          {/* Mentorship Offerings */}
          {profile.mentorshipAvailable ? (
            <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 via-paper to-emerald-100/30 p-6 shadow-card dark:border-emerald-900/40 dark:from-emerald-950/20 dark:to-ink-900 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-600 text-white shadow-sm">
                  <UserCheck size={18} />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-ink-900 dark:text-white">
                    Mentorship Available
                  </h4>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                    Open for 1-on-1 guidance sessions
                  </p>
                </div>
              </div>

              {profile.mentorshipTopics?.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-400">
                    Mentorship Topics:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.mentorshipTopics.map((topic, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-paper border border-emerald-200/60 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!isSelf && (
                <Link to={`/mentors`}>
                  <Button
                    variant="accent"
                    size="sm"
                    className="w-full text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                  >
                    Explore Mentorship Sessions
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 text-center">
              <Clock size={28} className="mx-auto text-ink-300" />
              <p className="mt-2 text-xs font-bold text-ink-700 dark:text-ink-300">
                Mentorship Currently Inactive
              </p>
              <p className="text-[11px] text-ink-500">
                This alumnus has currently paused mentorship sessions.
              </p>
            </div>
          )}

          {/* Education Details */}
          <div className="rounded-3xl border border-ink-100 bg-paper p-6 shadow-card dark:border-ink-800 space-y-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink-400">
              Education & Campus Roots
            </h4>
            <div className="space-y-1 text-xs">
              <p className="font-bold text-ink-900 dark:text-white">{college.name}</p>
              <p className="text-ink-600 dark:text-ink-300">{profile.degree}</p>
              {profile.department && (
                <p className="text-ink-500 text-[11px]">{profile.department}</p>
              )}
              <p className="text-accent-600 dark:text-accent-400 font-semibold text-[11px] pt-1">
                Graduated Class of {profile.graduationYear}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
