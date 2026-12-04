import React, { Component, Suspense } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { SkeletonCard } from './ui/Skeleton';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('MainContent ErrorBoundary caught exception:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center p-6 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
            <AlertTriangle size={28} />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-ink-900 dark:text-white">
            Component Rendering Encountered an Issue
          </h2>
          <p className="mt-2 max-w-md text-xs text-ink-500 dark:text-ink-400">
            An unexpected error occurred while rendering this dashboard module. The shell and other platform services remain fully operational.
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 min-h-[40px]"
          >
            <RefreshCw size={14} />
            <span>Reload Module</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function MainContent({ children, className = '' }) {
  return (
    <main
      id="main-content"
      role="main"
      tabIndex={-1}
      className={`flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 min-w-0 outline-none ${className}`}
    >
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-ink-200 dark:bg-ink-800" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            </div>
          }
        >
          {children}
        </Suspense>
      </ErrorBoundary>
    </main>
  );
}
