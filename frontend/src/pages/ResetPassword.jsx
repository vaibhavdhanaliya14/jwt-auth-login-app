import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import AuthCard from '../components/AuthCard';
import FormField from '../components/FormField';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import { toastApiError } from '../utils/toastErrors';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tokenFromUrl = params.get('token') || '';
  const emailFromUrl = params.get('email') || '';

  const [email] = useState(emailFromUrl);
  const [token] = useState(tokenFromUrl);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const ready = useMemo(() => !!(token && email), [token, email]);

  async function onSubmit(e) {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords must match');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        email,
        token,
        password,
        confirmPassword,
      });
      if (data.success) {
        toast.success(data.message);
        navigate('/login', { replace: true });
      }
    } catch (err) {
      toastApiError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center py-12">
      <AuthCard
        title="Set a new password"
        subtitle={
          ready
            ? 'Choose a strong password. All refresh sessions are cleared after reset.'
            : 'This link may be incomplete. Request a new email from Forgot password.'
        }
        footer={
          <p className="text-center text-sm text-slate-600 dark:text-slate-400">
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Back to login
            </Link>
          </p>
        }
      >
        {ready ? (
          <form className="space-y-4" onSubmit={onSubmit}>
            <FormField id="password" label="New password">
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
            <FormField id="confirmPassword" label="Confirm password">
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
              Update password
            </Button>
          </form>
        ) : null}
      </AuthCard>
    </div>
  );
}
