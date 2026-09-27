import { Link } from 'react-router-dom';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center">
      <h1 className="mb-2 font-display text-3xl font-semibold text-ink-900">Access restricted</h1>
      <p className="mb-6 max-w-sm text-ink-500">
        Your account doesn&apos;t have permission to view this page. If you think this is a mistake, contact your
        administrator.
      </p>
      <Link to="/dashboard" className="font-medium text-ink-900 underline">
        Back to dashboard
      </Link>
    </div>
  );
}
