import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const TOAST_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const TOAST_STYLES = {
  success:
    'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950/80 dark:border-emerald-700 dark:text-emerald-100',
  error:
    'bg-rose-50 border-rose-300 text-rose-950 dark:bg-rose-950/80 dark:border-rose-700 dark:text-rose-100',
  warning:
    'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950/80 dark:border-amber-700 dark:text-amber-100',
  info:
    'bg-blue-50 border-blue-300 text-blue-950 dark:bg-blue-950/80 dark:border-blue-700 dark:text-blue-100',
};

const ICON_COLORS = {
  success: 'text-emerald-600 dark:text-emerald-400',
  error: 'text-rose-600 dark:text-rose-400',
  warning: 'text-amber-600 dark:text-amber-400',
  info: 'text-blue-600 dark:text-blue-400',
};

export default function Toast({
  type = 'info',
  title,
  message,
  duration = 5000,
  onClose,
  action,
  className = '',
}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!duration || duration <= 0) return;
    const timer = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  const Icon = TOAST_ICONS[type] || TOAST_ICONS.info;
  const style = TOAST_STYLES[type] || TOAST_STYLES.info;
  const iconColor = ICON_COLORS[type] || ICON_COLORS.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-xl border p-4 shadow-xl backdrop-blur-md transition-all duration-200 animate-slide-up ${style} ${className}`}
    >
      <Icon size={20} className={`mt-0.5 shrink-0 ${iconColor}`} />
      <div className="flex-1 space-y-1">
        {title && <p className="text-xs font-bold leading-tight">{title}</p>}
        {message && <p className="text-xs leading-relaxed opacity-95">{message}</p>}
        {action && <div className="pt-1.5">{action}</div>}
      </div>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          onClose?.();
        }}
        className="flex h-6 w-6 items-center justify-center rounded-lg opacity-70 transition hover:opacity-100 hover:bg-black/10 dark:hover:bg-white/10"
        aria-label="Close notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
