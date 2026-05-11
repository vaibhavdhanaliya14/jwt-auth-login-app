import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import Button from '../components/Button';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <AuthCard
        title={`Hello, ${user?.name}`}
        subtitle="You are authenticated with a short-lived access token. The refresh token rotates on each refresh for tighter security."
      >
        <dl className="grid gap-4 sm:grid-cols-2">
          {[
            ['Email', user?.email],
            ['Role', user?.role],
            ['User ID', user?.id],
            ['Member since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'],
          ].map(([k, v]) => (
            <div
              key={k}
              className="rounded-2xl border border-slate-200/80 bg-white/60 p-4 dark:border-slate-700 dark:bg-slate-800/40"
            >
              <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {k}
              </dt>
              <dd className="mt-1 break-all text-sm font-medium text-slate-900 dark:text-slate-100">
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/profile" variant="primary">
            Edit profile
          </Button>
          {user?.role === 'admin' ? (
            <Button to="/admin" variant="ghost">
              Admin console
            </Button>
          ) : null}
        </div>
      </AuthCard>
    </div>
  );
}
