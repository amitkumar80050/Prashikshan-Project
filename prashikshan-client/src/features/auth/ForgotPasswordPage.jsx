import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useForgotPasswordMutation } from './authApi';
import Button from '../../components/Button';
import Input from '../../components/ui/Input';
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [forgotPassword, { isLoading, error }] = useForgotPasswordMutation();
  const [submittedEmail, setSubmittedEmail] = useState('');

  const onSubmit = async ({ email }) => {
    try {
      await forgotPassword({ email }).unwrap();
      setSubmittedEmail(email);
    } catch {
      // Handled via RTK Query error state
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
          Reset password
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 dark:text-ink-400">
          Enter your registered email address and we&apos;ll send you instructions to reset your password.
        </p>
      </div>

      {submittedEmail ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-5 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 animate-scale-in">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-bold">Password reset email dispatched</p>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                If an account matches <strong className="font-semibold text-emerald-950 dark:text-white">{submittedEmail}</strong>, you will receive an email shortly with a secure password reset link.
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-emerald-200 dark:border-emerald-800">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-white"
            >
              <ArrowLeft size={14} /> Back to Sign in
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Registered Email"
            id="email"
            type="email"
            icon={Mail}
            placeholder="name@university.edu"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email address is required',
              pattern: {
                value: /^\S+@\S+$/i,
                message: 'Please enter a valid email address',
              },
            })}
          />

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
              <AlertCircle size={16} className="shrink-0 text-red-500" />
              <span>{error.data?.message || 'Unable to request password reset. Please try again.'}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            loading={isLoading}
          >
            {isLoading ? 'Sending instructions…' : 'Send Reset Link'}
          </Button>

          <div className="pt-2 text-center text-xs text-ink-500 dark:text-ink-400">
            Remember your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
            >
              Sign in
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
