import { useState } from 'react';
import { CheckCircle2, Video, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { useRegisterForEventMutation, useCancelRegistrationMutation } from '../eventsApi';
import Button from '../../../components/Button';

export default function RegistrationButton({ event, isRegistered, userRegistration, onStatusChange }) {
  const [registerForEvent, { isLoading: isRegistering }] = useRegisterForEventMutation();
  const [cancelRegistration, { isLoading: isCancelling }] = useCancelRegistrationMutation();
  const [errorMsg, setErrorMsg] = useState(null);

  if (!event) return null;

  const now = new Date();
  const isPast = new Date(event.endDate) < now;
  const isLive = new Date(event.startDate) <= now && new Date(event.endDate) >= now;
  const isFull = event.capacity > 0 && event.registeredCount >= event.capacity;
  const isCancelled = event.status === 'cancelled';

  const handleRegister = async () => {
    setErrorMsg(null);
    try {
      await registerForEvent(event._id).unwrap();
      if (onStatusChange) onStatusChange('registered');
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to register for event');
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel your registration?')) return;
    setErrorMsg(null);
    try {
      await cancelRegistration(event._id).unwrap();
      if (onStatusChange) onStatusChange('cancelled');
    } catch (err) {
      setErrorMsg(err.data?.message || 'Failed to cancel registration');
    }
  };

  // If already registered
  if (isRegistered) {
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
            <CheckCircle2 size={14} /> Registered
          </span>

          {event.mode !== 'offline' && event.joinUrl && (
            <Button
              variant="accent"
              size="sm"
              onClick={() => window.open(event.joinUrl, '_blank', 'noopener,noreferrer')}
              className="inline-flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white"
            >
              <Video size={14} /> {isLive ? 'Join Live Now' : 'Join Link'}
            </Button>
          )}

          {!isPast && (
            <Button
              variant="ghost"
              size="sm"
              disabled={isCancelling}
              onClick={handleCancel}
              className="text-xs text-ink-400 hover:text-red-600"
            >
              {isCancelling ? 'Cancelling...' : 'Cancel'}
            </Button>
          )}
        </div>
        {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
      </div>
    );
  }

  // If event is cancelled
  if (isCancelled) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
        <AlertCircle size={13} /> Event Cancelled
      </span>
    );
  }

  // If event is past
  if (isPast) {
    return (
      <span className="inline-block text-xs font-medium text-ink-400">
        Event Concluded
      </span>
    );
  }

  // If capacity is full
  if (isFull) {
    return (
      <Button disabled variant="outline" size="sm" className="opacity-60 cursor-not-allowed">
        Capacity Full ({event.registeredCount}/{event.capacity})
      </Button>
    );
  }

  return (
    <div className="space-y-1">
      <Button
        variant="accent"
        size="sm"
        disabled={isRegistering}
        onClick={handleRegister}
        className="inline-flex items-center gap-1.5 font-medium shadow-sm"
      >
        {isRegistering ? (
          <>
            <Loader2 size={14} className="animate-spin" /> Registering...
          </>
        ) : (
          <>
            <UserCheck size={14} /> Register Now
          </>
        )}
      </Button>
      {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
    </div>
  );
}
