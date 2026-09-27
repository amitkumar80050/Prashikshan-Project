import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center">
      <h1 className="mb-2 font-display text-3xl font-semibold text-ink-900">Page not found</h1>
      <p className="mb-6 max-w-sm text-ink-500">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Link to="/dashboard" className="font-medium text-ink-900 underline">
        Back to dashboard
      </Link>
    </div>
  );
}
