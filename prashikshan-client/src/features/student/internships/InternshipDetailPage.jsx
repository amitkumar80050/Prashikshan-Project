import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { useGetInternshipQuery, useApplyToInternshipMutation } from '../../internships/internshipsApi';
import Button from '../../../components/Button';
import BookmarkButton from '../../../components/ui/BookmarkButton';
import { SkeletonText } from '../../../components/ui/Skeleton';

export default function InternshipDetailPage() {
  const { id, internshipId } = useParams();
  const internshipKey = id || internshipId;
  const navigate = useNavigate();
  const { data, isLoading } = useGetInternshipQuery(internshipKey, { skip: !internshipKey });
  const [applyToInternship, { isLoading: applying, error }] = useApplyToInternshipMutation();
  const [coverNote, setCoverNote] = useState('');
  const [applied, setApplied] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isLoading) return <SkeletonText lines={8} />;
  const internship = data?.data;
  if (!internship) return <p className="text-sm text-ink-400">Internship not found.</p>;

  const handleApply = async () => {
    try {
      await applyToInternship({ id: internshipKey, coverNote }).unwrap();
      setApplied(true);
    } catch {
      // error surfaced below via RTK Query error state
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: internship.title, url });
        return;
      } catch {
        // user cancelled or share failed; fall through to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <button onClick={() => navigate(-1)} className="mb-4 text-sm text-ink-500 hover:underline">
        ← Back to listings
      </button>

      <div className="mb-1 flex items-start justify-between">
        <h1 className="text-xl font-semibold">{internship.title}</h1>
        <div className="flex items-center gap-2">
          <BookmarkButton targetType="Internship" targetId={internship._id} />
          <button
            type="button"
            onClick={handleShare}
            className="rounded-full p-1.5 hover:bg-ink-100 dark:hover:bg-ink-800"
            aria-label="Share"
          >
            {copied ? <Check size={16} className="text-green-600" /> : <Share2 size={16} className="text-ink-400" />}
          </button>
        </div>
      </div>
      <p className="mb-4 text-sm text-ink-500">
        {internship.company?.name}
        {internship.company?.isVerified && (
          <span className="ml-2 rounded-full bg-green-50 px-2 py-0.5 text-[10px] text-green-700 dark:bg-green-900/20 dark:text-green-400">
            Verified
          </span>
        )}
      </p>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-ink-100 px-3 py-1 dark:bg-ink-800">{internship.location?.mode}</span>
        <span className="rounded-full bg-ink-100 px-3 py-1 dark:bg-ink-800">
          {internship.duration?.value} {internship.duration?.unit}
        </span>
        {internship.stipend?.isPaid && (
          <span className="rounded-full bg-ink-100 px-3 py-1 dark:bg-ink-800">₹{internship.stipend.amount}/mo</span>
        )}
        {internship.openings && (
          <span className="rounded-full bg-ink-100 px-3 py-1 dark:bg-ink-800">{internship.openings} openings</span>
        )}
      </div>

      <p className="mb-6 whitespace-pre-line text-sm text-ink-700 dark:text-ink-300">{internship.description}</p>

      {internship.eligibility?.minCgpa && (
        <p className="mb-4 text-sm text-ink-500">
          <span className="font-medium">Eligibility:</span> Minimum CGPA {internship.eligibility.minCgpa}
          {internship.eligibility.departments?.length > 0 && ` · ${internship.eligibility.departments.join(', ')}`}
        </p>
      )}

      {internship.skillsRequired?.length > 0 && (
        <div className="mb-6">
          <h3 className="mb-2 text-sm font-semibold">Skills required</h3>
          <div className="flex flex-wrap gap-2">
            {internship.skillsRequired.map((s) => (
              <span key={s} className="rounded-full border border-ink-100 px-2 py-1 text-xs dark:border-ink-800">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      <p className="mb-6 text-xs text-ink-400">
        Application deadline: {new Date(internship.applicationDeadline).toLocaleDateString()}
      </p>

      {applied ? (
        <p className="rounded-card bg-green-50 p-3 text-sm text-green-700 dark:bg-green-900/20 dark:text-green-400">
          Application submitted! Check "My Applications" for status updates.
        </p>
      ) : (
        <div>
          <label className="mb-1 block text-sm font-medium">Cover note (optional)</label>
          <textarea
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
            rows={4}
            maxLength={1000}
            className="mb-3 w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500 dark:border-ink-800 dark:bg-ink-900"
          />
          {error && <p className="mb-3 text-sm text-red-600">{error.data?.message || 'Failed to apply.'}</p>}
          <Button variant="accent" onClick={handleApply} disabled={applying}>
            {applying ? 'Submitting…' : 'Apply now'}
          </Button>
        </div>
      )}
    </div>
  );
}