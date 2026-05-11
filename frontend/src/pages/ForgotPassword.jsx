import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/client';
import AuthCard from '../components/AuthCard';
import FormField from '../components/FormField';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import { toastApiError } from '../utils/toastErrors';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      if (data.success) {
        toast.success(data.message);
        setSent(true);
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
        title="Reset password"
        subtitle={
          sent
            ? 'If an account exists for that email, we sent reset instructions (or printed a dev link in the server console).'
            : 'We will email a single-use link with a secure token.'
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
        {!sent ? (
          <form className="space-y-4" onSubmit={onSubmit}>
            <FormField id="email" label="Email">
              <TextInput
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormField>
            <Button type="submit" className="w-full" loading={loading}>
              Send reset link
            </Button>
          </form>
        ) : null}
      </AuthCard>
    </div>
  );
}
