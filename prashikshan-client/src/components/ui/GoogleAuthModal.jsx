import { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, UserCircle2, ChevronDown } from 'lucide-react';

const STORAGE_KEY = 'prashikshan_google_accounts';

const DEFAULT_ACCOUNTS = [
  {
    name: 'Priya Sharma',
    email: 'priya.sharma.google@gmail.com',
    avatarBg: 'bg-[#1a73e8] text-white',
  },
  {
    name: 'Rahul Verma',
    email: 'rahul.verma.student@gmail.com',
    avatarBg: 'bg-[#1e8e3e] text-white',
  },
];

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function loadSavedAccounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ACCOUNTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Ignore storage errors and fall back to defaults
  }
  return DEFAULT_ACCOUNTS;
}

function saveAccountToHistory(account) {
  try {
    const existing = loadSavedAccounts();
    const normalizedEmail = account.email.trim().toLowerCase();
    const filtered = existing.filter((a) => a.email.toLowerCase() !== normalizedEmail);
    const updated = [
      {
        name: account.name.trim() || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        avatarBg: account.avatarBg || 'bg-[#0b57d0] text-white',
      },
      ...filtered,
    ].slice(0, 5);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function GoogleLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={`${className} shrink-0`} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

const INFO_CONTENT = {
  help: {
    title: 'Google Sign-In Help',
    body: 'Choose an existing Google account or select "Use another account" to sign in or register with Prashikshan. Your verified email is used to create or access your Prashikshan profile.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Prashikshan only receives your name, email address, and profile avatar from Google to authenticate your account and personalize your profile.',
  },
  terms: {
    title: 'Terms of Service',
    body: 'By continuing with Google, you agree to use Prashikshan in accordance with institutional and platform guidelines.',
  },
};

export default function GoogleAuthModal({
  isOpen,
  mode = 'signin',
  isLoading = false,
  errorMessage = '',
  onClearError,
  onClose,
  onSelectAccount,
}) {
  const [step, setStep] = useState('choose'); // 'choose' | 'custom'
  const [accounts, setAccounts] = useState(loadSavedAccounts);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [localError, setLocalError] = useState('');
  const [language, setLanguage] = useState('English (United States)');
  const [infoTopic, setInfoTopic] = useState(null);
  const emailInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setStep('choose');
      setAccounts(loadSavedAccounts());
      setLocalError('');
      setInfoTopic(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === 'custom') {
      emailInputRef.current?.focus();
    }
  }, [step]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (infoTopic) {
          setInfoTopic(null);
        } else if (!isLoading) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, infoTopic, isLoading, onClose]);

  if (!isOpen) return null;

  const displayedError = localError || errorMessage;

  const handleAccountPick = (account) => {
    if (isLoading) return;
    setLocalError('');
    onClearError?.();
    const updated = saveAccountToHistory(account);
    setAccounts(updated);
    onSelectAccount(account.email, account.name);
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmedEmail = customEmail.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setLocalError('Enter a valid email address');
      return;
    }

    const derivedName =
      customName.trim() ||
      trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    setLocalError('');
    onClearError?.();
    const updated = saveAccountToHistory({ email: trimmedEmail, name: derivedName });
    setAccounts(updated);
    onSelectAccount(trimmedEmail, derivedName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f0f4f9] p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-oauth-heading"
    >
      <div className="w-full max-w-[880px] my-auto">
        {/* Main Google Identity Card */}
        <div className="relative bg-white rounded-[28px] border border-[#e0e3e7] shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden">
          {/* Top Linear Progress Bar during authentication */}
          {isLoading && (
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#e8f0fe] overflow-hidden">
              <div className="h-full w-1/2 bg-[#0b57d0] animate-pulse rounded-full" />
            </div>
          )}

          {/* Top Bar: Sign in with Google */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#e0e3e7]">
            <div className="flex items-center gap-3">
              <GoogleLogo className="w-[18px] h-[18px]" />
              <span className="text-sm font-medium text-[#444746]">
                {mode === 'signup' ? 'Sign up with Google' : 'Sign in with Google'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              aria-label="Close Google Sign-In"
              className="rounded-full p-1.5 text-[#444746] hover:bg-[#f0f4f9] transition-colors disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>

          {/* Two-Column Body */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 px-6 py-8 sm:px-10 sm:py-10">
            {/* Left Column: App Branding & Prompt Title */}
            <div className="flex flex-col">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary-600 via-indigo-600 to-accent-600 font-display text-xl font-bold text-white shadow-md shadow-primary-500/20">
                P
              </div>

              <h1
                id="google-oauth-heading"
                className="mt-5 text-[28px] sm:text-[32px] leading-[1.2] font-normal text-[#1f1f1f] tracking-tight"
              >
                {step === 'choose'
                  ? 'Choose an account'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Sign in'}
              </h1>

              <p className="mt-2 text-base text-[#1f1f1f]">
                to continue to{' '}
                <span className="font-medium text-[#0b57d0]">Prashikshan</span>
              </p>
            </div>

            {/* Right Column: Account List or Custom Account Form */}
            <div className="flex flex-col justify-center">
              {step === 'choose' ? (
                <div>
                  <div className="divide-y divide-[#dadce0] border-b border-[#dadce0]">
                    {accounts.map((account) => (
                      <button
                        key={account.email}
                        type="button"
                        disabled={isLoading}
                        onClick={() => handleAccountPick(account)}
                        className="w-full flex items-center gap-3.5 py-3.5 px-2 text-left hover:bg-[#f0f4f9]/70 transition-colors disabled:opacity-60"
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                            account.avatarBg || 'bg-[#1a73e8] text-white'
                          }`}
                        >
                          {getInitials(account.name, account.email)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-[#1f1f1f] truncate">
                            {account.name}
                          </div>
                          <div className="text-xs text-[#444746] truncate">
                            {account.email}
                          </div>
                        </div>
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setLocalError('');
                        onClearError?.();
                        setStep('custom');
                      }}
                      className="w-full flex items-center gap-3.5 py-3.5 px-2 text-left hover:bg-[#f0f4f9]/70 transition-colors disabled:opacity-60"
                    >
                      <div className="h-8 w-8 flex items-center justify-center text-[#444746] shrink-0">
                        <UserCircle2 size={22} strokeWidth={1.6} />
                      </div>
                      <span className="text-sm font-medium text-[#1f1f1f]">
                        Use another account
                      </span>
                    </button>
                  </div>

                  {displayedError && (
                    <div className="mt-4 flex items-center gap-2 text-xs text-[#b3261e]">
                      <AlertCircle size={15} className="shrink-0" />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  <p className="mt-6 text-xs leading-5 text-[#444746]">
                    Before using this app, you can review Prashikshan’s{' '}
                    <button
                      type="button"
                      onClick={() => setInfoTopic('privacy')}
                      className="text-[#0b57d0] font-medium hover:underline"
                    >
                      Privacy Policy
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => setInfoTopic('terms')}
                      className="text-[#0b57d0] font-medium hover:underline"
                    >
                      Terms of Service
                    </button>
                    .
                  </p>
                </div>
              ) : (
                <form onSubmit={handleCustomSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="google-custom-email"
                      className="block text-xs font-medium text-[#444746] mb-1.5"
                    >
                      Email address
                    </label>
                    <input
                      ref={emailInputRef}
                      id="google-custom-email"
                      type="email"
                      value={customEmail}
                      onChange={(e) => {
                        setCustomEmail(e.target.value);
                        if (localError) setLocalError('');
                      }}
                      placeholder="your.name@gmail.com"
                      disabled={isLoading}
                      className="w-full rounded-[4px] border border-[#747775] bg-white px-3.5 py-3 text-sm text-[#1f1f1f] placeholder:text-[#747775] focus:border-[#0b57d0] focus:outline-none focus:ring-1 focus:ring-[#0b57d0] disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="google-custom-name"
                      className="block text-xs font-medium text-[#444746] mb-1.5"
                    >
                      Full name (optional)
                    </label>
                    <input
                      id="google-custom-name"
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="e.g. Amit Yadav"
                      disabled={isLoading}
                      className="w-full rounded-[4px] border border-[#747775] bg-white px-3.5 py-3 text-sm text-[#1f1f1f] placeholder:text-[#747775] focus:border-[#0b57d0] focus:outline-none focus:ring-1 focus:ring-[#0b57d0] disabled:opacity-60"
                    />
                  </div>

                  {displayedError && (
                    <div className="flex items-center gap-2 text-xs text-[#b3261e]">
                      <AlertCircle size={15} className="shrink-0" />
                      <span>{displayedError}</span>
                    </div>
                  )}

                  <p className="text-xs leading-5 text-[#444746]">
                    We’ll sign you in or create your Prashikshan account using this Google email.
                  </p>

                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setLocalError('');
                        onClearError?.();
                        setStep('choose');
                      }}
                      className="rounded-full px-4 py-2 text-sm font-medium text-[#0b57d0] hover:bg-[#0b57d0]/5 transition-colors disabled:opacity-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || !customEmail.trim()}
                      className="rounded-full bg-[#0b57d0] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0842a0] transition-colors disabled:opacity-50"
                    >
                      {isLoading ? 'Signing in…' : 'Next'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Footer matching Google Identity layout */}
        <footer className="mt-4 px-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#444746]">
          <div className="relative inline-flex items-center">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none bg-transparent pr-6 py-1.5 text-xs text-[#444746] rounded hover:bg-[#e0e3e7]/50 focus:outline-none cursor-pointer"
            >
              <option value="English (United States)">English (United States)</option>
              <option value="English (India)">English (India)</option>
              <option value="हिन्दी (भारत)">हिन्दी (भारत)</option>
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute right-1.5 text-[#444746]"
            />
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setInfoTopic('help')}
              className="hover:text-[#1f1f1f] transition-colors"
            >
              Help
            </button>
            <button
              type="button"
              onClick={() => setInfoTopic('privacy')}
              className="hover:text-[#1f1f1f] transition-colors"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setInfoTopic('terms')}
              className="hover:text-[#1f1f1f] transition-colors"
            >
              Terms
            </button>
          </div>
        </footer>
      </div>

      {/* Lightweight Info Dialog for Help / Privacy / Terms */}
      {infoTopic && INFO_CONTENT[infoTopic] && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#e0e3e7]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-[#1f1f1f]">
                {INFO_CONTENT[infoTopic].title}
              </h2>
              <button
                type="button"
                onClick={() => setInfoTopic(null)}
                className="rounded-full p-1 text-[#444746] hover:bg-[#f0f4f9]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-[#444746] leading-relaxed">
              {INFO_CONTENT[infoTopic].body}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoTopic(null)}
                className="rounded-full bg-[#0b57d0] px-5 py-2 text-xs font-medium text-white hover:bg-[#0842a0]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
