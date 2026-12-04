import { Link, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Search, FileQuestion } from 'lucide-react';
import Button from '../components/Button';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 text-center text-foreground transition-colors">
      <div className="mx-auto max-w-md">
        {/* Visual Badge */}
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary-50 text-primary-600 dark:bg-primary-950/70 dark:text-primary-400 border border-primary-200 dark:border-primary-800 shadow-sm animate-scale-in">
          <FileQuestion size={40} />
        </div>

        <span className="font-mono text-xs font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
          Error 404
        </span>

        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-900 dark:text-white">
          Page Not Found
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
          The page or resource you are looking for doesn&apos;t exist, has been removed, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            icon={ArrowLeft}
            className="w-full sm:w-auto"
          >
            Go Back
          </Button>

          <Link to="/dashboard" className="w-full sm:w-auto">
            <Button variant="primary" icon={Home} className="w-full">
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="mt-8 border-t border-ink-100 pt-6 dark:border-ink-800">
          <Link
            to="/"
            className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
          >
            Visit Public Homepage →
          </Link>
        </div>
      </div>
    </div>
  );
}
