import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { useResetPasswordMutation } from './authApi';
import Button from '../../components/Button';
import PasswordField from '../../components/ui/PasswordField';
import { CheckCircle2, ArrowRight, AlertCircle, ShieldAlert } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const uid = searchParams.get('uid') || '';
  const token = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const [resetPassword, { isLoading, error }] = useResetPasswordMutation();
  const [success, setSuccess] = useState(false);

  const passwordValue = watch('password');

  const onSubmit = async ({ password }) => {
    try {
      await resetPassword({ uid, token, password }).unwrap();
      setSuccess(true);
    } catch {
      // Handled via RTK Query error
    }
  };

  if (!uid || !token) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-5 text-amber-900 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-600 shrink-0" />
          <div>
            <h3 className="font-bold text-sm">Invalid or Expired Reset Link</h3>
            <p className="mt-1 text-xs text-amber-800 dark:text-amber-300">
              This password reset link is missing required authorization parameters or has expired.
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-amber-200 pt-3 dark:border-amber-800">
          <Link
            to="/forgot-password"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline dark:text-amber-300 dark:hover:text-white"
          >
            Request a new password reset link <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
          Set new password
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 dark:text-ink-400">
          Choose a strong, unique password to secure your Prashikshan account.
        </p>
      </div>

      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 animate-scale-in">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-bold">Password updated successfully</p>
              <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                Your new password has been verified. You can now sign in with your updated credentials.
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-emerald-200 dark:border-emerald-800">
            <Link to="/login">
              <Button variant="primary" iconRight={ArrowRight}>
                Sign In to Prashikshan
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <PasswordField
            label="New Password"
            id="password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register('password', {
              required: 'New password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters long',
              },
            })}
          />

          <PasswordField
            label="Confirm New Password"
            id="confirmPassword"
            placeholder="Re-enter your new password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your new password',
              validate: (value) => value === passwordValue || 'Passwords do not match',
            })}
          />

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error.data?.message || 'Failed to reset password. The link may have expired.'}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            loading={isLoading}
          >
            {isLoading ? 'Updating password…' : 'Save New Password'}
          </Button>

          <div className="pt-2 text-center text-xs text-ink-500 dark:text-ink-400">
            <Link
              to="/login"
              className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
            >
              ← Return to Sign in
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
