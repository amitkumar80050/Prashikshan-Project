import { useNavigate } from 'react-router-dom';

export default function DashboardCard({ label, value, icon: Icon, accent = 'ink', onClick, href, loading = false }) {
  const navigate = useNavigate();
  
  const accentClasses = {
    ink: 'bg-ink-50 text-ink-900 dark:bg-ink-800 dark:text-ink-100',
    amber: 'bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-200',
    teal: 'bg-teal-100 text-teal-600 dark:bg-teal-900 dark:text-teal-200',
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (href) {
      navigate(href);
    }
  };

  const isClickable = onClick || href;

  return (
    <div
      onClick={handleClick}
      className={`rounded-card border border-ink-100 bg-paper p-5 shadow-card dark:border-ink-800 dark:bg-ink-900 transition-all duration-200 ${
        isClickable ? 'cursor-pointer hover:shadow-lg hover:border-ink-300 dark:hover:border-ink-600 hover:-translate-y-1' : ''
      }`}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={isClickable ? (e) => e.key === 'Enter' && handleClick() : undefined}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-500 dark:text-ink-400">{label}</span>
        {Icon && (
          <span className={`rounded-card p-2 ${accentClasses[accent]} transition-transform duration-200 ${isClickable ? 'group-hover:scale-110' : ''}`}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-ink-900 dark:text-white">
        {loading ? <span className="inline-block h-8 w-16 animate-pulse rounded bg-ink-200 dark:bg-ink-700"></span> : value}
      </p>
    </div>
  );
}
