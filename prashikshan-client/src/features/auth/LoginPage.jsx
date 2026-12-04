import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useLoginMutation } from './authApi';
import { setCredentials } from './authSlice';
import Button from '../../components/Button';
import Input from '../../components/ui/Input';
import PasswordField from '../../components/ui/PasswordField';
import GoogleAuthButton from '../../components/ui/GoogleAuthButton';
import { Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const [login, { isLoading, error }] = useLoginMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = async (formData) => {
    try {
      const result = await login(formData).unwrap();
      const payload = result?.data || result;
      dispatch(setCredentials(payload));
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch {
      // RTK Query exposes response in error
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
          Welcome back
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 dark:text-ink-400">
          Sign in to your Prashikshan verified account.
        </p>
      </div>

      <div className="mb-4">
        <GoogleAuthButton label="Sign in with Google" mode="signin" />
        <div className="relative flex items-center justify-center my-4">
          <div className="border-t border-ink-200 dark:border-ink-800 w-full" />
          <span className="bg-white dark:bg-ink-900 px-3 text-[11px] font-medium uppercase tracking-wider text-ink-400 shrink-0">
            Or with email & password
          </span>
          <div className="border-t border-ink-200 dark:border-ink-800 w-full" />
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email Address"
          id="email"
          type="email"
          autoComplete="email"
          icon={Mail}
          placeholder="name@university.edu"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^\S+@\S+$/i,
              message: 'Please enter a valid email address',
            },
          })}
        />

        <div>
          <div className="relative">
            <PasswordField
              label="Password"
              id="password"
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
            />
          </div>
          <div className="mt-1.5 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-primary-600 hover:underline dark:text-primary-400"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{error.data?.message || 'Invalid credentials or login failed. Please try again.'}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          loading={isLoading}
          iconRight={ArrowRight}
        >
          {isLoading ? 'Signing in…' : 'Sign in to Account'}
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between border-t border-ink-100 pt-4 text-xs text-ink-500 dark:border-ink-800 dark:text-ink-400 gap-2">
        <Link
          to="/verify-otp"
          className="font-semibold text-primary-600 hover:underline dark:text-primary-400"
        >
          Sign in with Email OTP
        </Link>
        <Link
          to="/register"
          className="font-semibold text-ink-800 hover:underline dark:text-ink-200"
        >
          Create new account
        </Link>
      </div>
    </div>
  );
}
