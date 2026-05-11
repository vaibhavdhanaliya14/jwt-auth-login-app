import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import FormField from '../components/FormField';
import TextInput from '../components/TextInput';
import Button from '../components/Button';
import { toastApiError } from '../utils/toastErrors';

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  async function saveProfile(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.patch('/users/profile', { name, email });
      if (data.success) {
        toast.success(data.message || 'Saved');
        await refreshUser();
      }
    } catch (err) {
      toastApiError(err);
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords must match');
      return;
    }
    setSavingPw(true);
    try {
      const { data } = await api.patch('/users/password', {
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      if (data.success) {
        toast.success(data.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        await logout();
        navigate('/login', { replace: true });
      }
    } catch (err) {
      toastApiError(err);
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
      <AuthCard title="Profile" subtitle="Update how you appear and how you sign in.">
        <form className="space-y-4" onSubmit={saveProfile}>
          <FormField id="name" label="Name">
            <TextInput
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </FormField>
          <FormField id="email" label="Email">
            <TextInput
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormField>
          <Button type="submit" loading={savingProfile}>
            Save profile
          </Button>
        </form>
      </AuthCard>

      <AuthCard
        title="Change password"
        subtitle="All devices are signed out after a password change except this tab until you login again elsewhere."
      >
        <form className="space-y-4" onSubmit={savePassword}>
          <FormField id="currentPassword" label="Current password">
            <TextInput
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </FormField>
          <FormField id="newPassword" label="New password">
            <TextInput
              id="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
            />
          </FormField>
          <FormField id="confirmNewPassword" label="Confirm new password">
            <TextInput
              id="confirmNewPassword"
              type="password"
              autoComplete="new-password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              required
            />
          </FormField>
          <Button variant="danger" type="submit" loading={savingPw}>
            Update password
          </Button>
        </form>
      </AuthCard>
    </div>
  );
}
