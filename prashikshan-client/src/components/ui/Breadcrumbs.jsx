import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

function toLabel(segment) {
  return segment.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex items-center text-sm text-ink-500">
      <Link to="/dashboard" className="hover:text-ink-900 dark:hover:text-white">
        Home
      </Link>
      {segments.map((seg, i) => {
        const path = '/' + segments.slice(0, i + 1).join('/');
        const isLast = i === segments.length - 1;
        return (
          <span key={path} className="flex items-center">
            <ChevronRight size={14} className="mx-1 text-ink-300" />
            {isLast ? (
              <span aria-current="page" className="font-medium text-ink-900 dark:text-white">
                {toLabel(seg)}
              </span>
            ) : (
              <Link to={path} className="hover:text-ink-900 dark:hover:text-white">
                {toLabel(seg)}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}