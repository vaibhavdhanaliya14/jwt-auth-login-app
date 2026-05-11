import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import FormField from '../components/FormField';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import { toastApiError } from '../utils/toastErrors';

export default function Login() {
  const { loginWithTokens } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) {
        await loginWithTokens(data.data.accessToken, data.data.user);
        toast.success(data.message || 'Welcome back');
        navigate(from, { replace: true });
      }
    } catch (err) {
      const list = err.response?.data?.errors;
      if (Array.isArray(list) && list.length) {
        setErrors({ form: list.join(' · ') });
      }
      toastApiError(err, 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center py-12">
      <AuthCard
        title="Welcome back"
        subtitle="Sign in with your email. Refresh tokens stay in an httpOnly cookie."
        footer={
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            No account?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Register
            </Link>
            {' · '}
            <Link
              to="/forgot-password"
              className="font-semibold text-slate-700 hover:underline dark:text-slate-300"
            >
              Forgot password
            </Link>
          </p>
        }
      >
        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          {errors.form ? (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
              {errors.form}
            </p>
          ) : null}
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
          <FormField id="password" label="Password">
            <TextInput
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </FormField>
          <Button type="submit" className="w-full" loading={loading}>
            Sign in
          </Button>
        </form>
      </AuthCard>
    </div>
  );
}
