import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-ink-900 px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="font-display text-2xl font-semibold text-paper">Prashikshan</span>
          <p className="mt-1 text-sm text-ink-300">Academia · Industry · Interface</p>
        </div>
        <div className="rounded-card bg-paper p-8 shadow-card">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
