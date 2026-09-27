import { Video } from 'lucide-react';
import Button from './Button';

/**
 * Generic "join meeting" action for any entity with a meeting link —
 * mentor sessions, interviews, webinars. Opens Jitsi/Zoom/Meet links in
 * a new tab; no in-app video call is implemented (out of scope for this
 * MERN roadmap), just a reliable, consistent join action everywhere a
 * link exists.
 */
export default function JoinMeetingButton({ link, label = 'Join meeting' }) {
  if (!link) return null;
  return (
    <Button variant="accent" onClick={() => window.open(link, '_blank', 'noopener,noreferrer')}>
      <Video size={16} /> {label}
    </Button>
  );
}