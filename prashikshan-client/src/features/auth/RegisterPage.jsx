import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import {
  useRegisterMutation,
  useVerifyRegistrationOtpMutation,
  useResendRegistrationOtpMutation,
} from './authApi';
import { setCredentials } from './authSlice';
import Button from '../../components/Button';
import Input from '../../components/ui/Input';
import PasswordField from '../../components/ui/PasswordField';
import OtpInput from '../../components/ui/OtpInput';
import Modal from '../../components/Modal';
import GoogleAuthButton from '../../components/ui/GoogleAuthButton';
import {
  User,
  Mail,
  ArrowRight,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
  KeyRound,
} from 'lucide-react';

export default function RegisterPage() {
  const [step, setStep] = useState(1); // 1 = Details, 2 = Verify OTP
  const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [registeredName, setRegisteredName] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  });

  const [registerUser, { isLoading: isRegistering, error: registerError }] = useRegisterMutation();
  const [verifyRegistrationOtp, { isLoading: isVerifying, error: verifyError }] = useVerifyRegistrationOtpMutation();
  const [resendOtp, { isLoading: isResending }] = useResendRegistrationOtpMutation();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const onRegisterSubmit = async (formData) => {
    try {
      const res = await registerUser(formData).unwrap();
      const payload = res?.data || res;
      setRegisteredEmail(formData.email.trim().toLowerCase());
      setRegisteredName(formData.name.trim());
      if (payload?.devOtp) {
        setDevOtp(payload.devOtp);
      }
      setStep(2);
      setIsOtpModalOpen(true);
      setResendCooldown(60);
      setOtpCode('');
      setOtpError('');
    } catch {
      // Handled via RTK Query registerError
    }
  };

  const handleVerifyOtp = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const cleanCode = (otpCode || '').trim();
    if (cleanCode.length !== 6) {
      setOtpError('Please enter the full 6-digit verification code.');
      return;
    }
    setOtpError('');
    try {
      const result = await verifyRegistrationOtp({
        email: registeredEmail,
        otp: cleanCode,
        code: cleanCode,
      }).unwrap();

      const payload = result?.data || result;
      setIsOtpModalOpen(false);
      dispatch(setCredentials(payload));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setOtpError(err?.data?.message || 'Verification failed. Please check the code and try again.');
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;
    try {
      const res = await resendOtp({ email: registeredEmail }).unwrap();
      const payload = res?.data || res;
      if (payload?.devOtp) {
        setDevOtp(payload.devOtp);
      }
      setResendCooldown(60);
      setOtpError('');
    } catch {
      // Handled via RTK Query
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink-900 dark:text-white">
          {step === 1 ? 'Create an account' : 'Verify your email'}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-500 dark:text-ink-400">
          {step === 1
            ? "Join India's academia-industry talent network."
            : `We sent a 6-digit verification code to ${registeredEmail}. Please check your Inbox and Spam/Junk folder.`}
        </p>
      </div>

      {step === 1 ? (
        <>
          <div className="mb-4">
            <GoogleAuthButton label="Sign up with Google" mode="signup" />
            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-ink-200 dark:border-ink-800 w-full" />
              <span className="bg-white dark:bg-ink-900 px-3 text-[11px] font-medium uppercase tracking-wider text-ink-400 shrink-0">
                Or register with email
              </span>
              <div className="border-t border-ink-200 dark:border-ink-800 w-full" />
            </div>
          </div>

          <form onSubmit={handleSubmit(onRegisterSubmit)} className="space-y-4" noValidate>
            <Input
              label="Full Name"
              id="name"
              autoComplete="name"
              icon={User}
              placeholder="Aditi Sharma"
              error={errors.name?.message}
              {...register('name', { required: 'Name is required' })}
            />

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

            <PasswordField
              label="Password"
              id="password"
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              helperText="Must be at least 8 characters long."
              error={errors.password?.message}
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 8,
                  message: 'Password must be at least 8 characters',
                },
              })}
            />

            {registerError && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/80 p-3 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300">
                <AlertCircle size={16} className="shrink-0 text-red-500" />
                <span>{registerError.data?.message || 'Registration failed. Please check your details and try again.'}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              loading={isRegistering}
              iconRight={ArrowRight}
            >
              {isRegistering ? 'Sending verification code…' : 'Create Free Account'}
            </Button>
          </form>

          <div className="mt-6 border-t border-ink-100 pt-4 text-center text-xs text-ink-500 dark:border-ink-800 dark:text-ink-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-600 hover:underline dark:text-primary-400">
              Sign in
            </Link>
          </div>
        </>
      ) : (
        /* Step 2 Inline View (Fallback & persistent if dialog is closed) */
        <div className="space-y-5">
          <div className="rounded-2xl border border-primary-200 bg-primary-50/50 p-4 text-xs dark:border-primary-900 dark:bg-primary-950/30">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink-800 dark:text-ink-200">
                Security code sent to:
              </span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-primary-600 hover:underline font-semibold dark:text-primary-400"
              >
                Change Email
              </button>
            </div>
            <p className="mt-1 font-mono font-medium text-ink-900 dark:text-white">
              {registeredEmail}
            </p>
          </div>

          <div className="flex justify-center">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => setIsOtpModalOpen(true)}
              iconRight={KeyRound}
            >
              Open OTP Filling Dialog
            </Button>
          </div>

          <div className="border-t border-ink-100 pt-4 dark:border-ink-800">
            <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
              <div>
                <label className="mb-2 block text-xs font-semibold text-ink-700 dark:text-ink-200">
                  Or enter 6-digit code below:
                </label>
                <OtpInput
                  length={6}
                  value={otpCode}
                  onChange={(val) => {
                    setOtpCode(val);
                    if (otpError) setOtpError('');
                  }}
                  onComplete={(val) => setOtpCode(val)}
                  error={otpError || verifyError?.data?.message}
                />
              </div>

              {devOtp && (
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Sparkles size={13} className="text-amber-600" />
                    Dev Code: <strong className="font-mono tracking-wider">{devOtp}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpCode(devOtp)}
                    className="font-semibold text-amber-900 underline hover:no-underline dark:text-amber-300"
                  >
                    Auto-fill
                  </button>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                loading={isVerifying}
                disabled={otpCode.length !== 6}
                iconRight={CheckCircle2}
              >
                {isVerifying ? 'Verifying & Activating…' : 'Verify & Complete Registration'}
              </Button>

              <div className="flex items-center justify-between text-xs pt-2">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending}
                  className={`inline-flex items-center gap-1.5 ${
                    resendCooldown > 0
                      ? 'text-ink-400 cursor-not-allowed'
                      : 'font-semibold text-primary-600 hover:underline dark:text-primary-400'
                  }`}
                >
                  <RefreshCw size={13} className={isResending ? 'animate-spin' : ''} />
                  <span>{resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1 font-semibold text-ink-600 hover:underline dark:text-ink-300"
                >
                  <ArrowLeft size={13} />
                  <span>Back to details</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DEDICATED OTP FILLING DIALOG BOX (MODAL) */}
      <Modal
        open={isOtpModalOpen}
        onClose={() => setIsOtpModalOpen(false)}
        title="Email Verification"
        subtitle={`Enter the 6-digit code sent to ${registeredEmail}`}
        size="sm"
      >
        <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
          <div className="flex items-center gap-3 rounded-xl border border-ink-100 bg-ink-50/60 p-3 text-xs dark:border-ink-800 dark:bg-ink-800/40">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-950/60 dark:text-primary-400">
              <ShieldCheck size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink-900 dark:text-white">
                {registeredEmail}
              </p>
              <p className="text-[11px] text-ink-500 dark:text-ink-400">
                Code expires in 15 minutes. Check Inbox/Spam.
              </p>
            </div>
          </div>

          {/* Dev mode helper hint */}
          {devOtp && (
            <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <span className="flex items-center gap-1.5 font-medium">
                <Sparkles size={13} className="text-amber-600" />
                Dev Mode Code: <strong className="font-mono tracking-wider">{devOtp}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setOtpCode(devOtp);
                  if (otpError) setOtpError('');
                }}
                className="font-semibold text-amber-900 underline hover:no-underline dark:text-amber-300"
              >
                Auto-fill
              </button>
            </div>
          )}

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-600 dark:text-ink-300">
              6-Digit Security Code *
            </label>
            <OtpInput
              length={6}
              value={otpCode}
              autoFocus={true}
              onChange={(val) => {
                setOtpCode(val);
                if (otpError) setOtpError('');
              }}
              onComplete={(val) => setOtpCode(val)}
              error={otpError || verifyError?.data?.message}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            loading={isVerifying}
            disabled={otpCode.length !== 6}
            iconRight={CheckCircle2}
          >
            {isVerifying ? 'Verifying & Activating…' : 'Verify & Complete Registration'}
          </Button>

          <div className="flex items-center justify-between border-t border-ink-100 pt-3 text-xs dark:border-ink-800">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResending}
              className={`inline-flex items-center gap-1.5 ${
                resendCooldown > 0
                  ? 'text-ink-400 cursor-not-allowed'
                  : 'font-semibold text-primary-600 hover:underline dark:text-primary-400'
              }`}
            >
              <RefreshCw size={12} className={isResending ? 'animate-spin' : ''} />
              <span>{resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend code'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOtpModalOpen(false);
                setStep(1);
              }}
              className="font-semibold text-ink-600 hover:underline dark:text-ink-300"
            >
              Change Email
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
