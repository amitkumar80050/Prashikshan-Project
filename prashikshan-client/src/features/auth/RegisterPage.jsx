import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useRegisterMutation } from './authApi';
import Button from '../../components/Button';

export default function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [registerUser, { isLoading, error }] = useRegisterMutation();
  const navigate = useNavigate();

  const onSubmit = async (formData) => {
    await registerUser(formData).unwrap();
    navigate('/login');
  };

  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-semibold text-ink-900">Create your account</h2>
      <p className="mb-6 text-sm text-ink-500">Join the academia-industry network.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-ink-700">
            Full name
          </label>
          <input
            id="name"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            {...register('name', { required: 'Name is required' })}
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            {...register('email', { required: 'Email is required' })}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink-700">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="w-full rounded-card border border-ink-100 px-3 py-2 text-sm outline-none focus:border-ink-500"
            {...register('password', { required: 'Password is required', minLength: 8 })}
          />
          {errors.password && <p className="mt-1 text-xs text-red-600">Minimum 8 characters.</p>}
        </div>

        {error && (
          <p className="text-sm text-red-600">
            {error.data?.message || 'Something went wrong. Please try again.'}
          </p>
        )}

        <Button type="submit" variant="accent" className="w-full" disabled={isLoading}>
          {isLoading ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-ink-900 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
