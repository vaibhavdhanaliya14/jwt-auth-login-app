import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import FormField from '../components/FormField';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import { toastApiError } from '../utils/toastErrors';

export default function Register() {
  const { loginWithTokens } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords must match' });
      toast.error('Passwords must match');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name,
        email,
        password,
        confirmPassword,
      });
      if (data.success) {
        await loginWithTokens(data.data.accessToken, data.data.user);
        toast.success(data.message || 'Account created');
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      const errs = err.response?.data?.errors;
      if (Array.isArray(errs) && errs.length === 1) {
        setFieldErrors({ form: errs[0] });
      }
      toastApiError(err, 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center py-12">
      <AuthCard
        title="Create account"
        subtitle="Your password is hashed with bcrypt before it ever hits the database."
        footer={
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Sign in
            </Link>
          </p>
        }
      >
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {fieldErrors.form ? (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {fieldErrors.form}
            </p>
          ) : null}
          <FormField id="name" label="Full name">
            <TextInput
              id="name"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormField>
          <FormField id="email" label="Email">
            <TextInput
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormField>
          <FormField
            id="password"
            label="Password"
            hint="At least 8 characters"
            error={fieldErrors.password}
          >
            <TextInput
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </FormField>
          <FormField
            id="confirmPassword"
            label="Confirm password"
            error={fieldErrors.confirmPassword}
          >
            <TextInput
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </FormField>
          <Button type="submit" className="w-full" loading={loading}>
            Create account
          </Button>
        </form>
      </AuthCard>
    </div>
  );
}
