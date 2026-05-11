import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import AuthCard from '../components/AuthCard';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        Production patterns
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
        JWT access + refresh, done right
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-lg text-slate-600 dark:text-slate-400">
        React and Express with MongoDB, HTTP-only refresh cookies, rotating refresh
        tokens, and protected routes — ready to extend.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        {user ? (
          <Button to="/dashboard">Open dashboard</Button>
        ) : (
          <>
            <Button to="/register">Create account</Button>
            <Button to="/login" variant="ghost">
              Sign in
            </Button>
          </>
        )}
      </div>
      <div className="mt-16">
        <AuthCard
          title="Architecture snapshot"
          subtitle="MVC backend, thin API client with refresh queue, React context for session."
        >
          <ul className="space-y-3 text-left text-sm text-slate-600 dark:text-slate-400">
            <li>
              <strong className="text-slate-900 dark:text-white">Access token</strong>{' '}
              — short-lived JWT in memory + localStorage for reloads.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Refresh token</strong>{' '}
              — longer JWT in httpOnly cookie; server stores SHA-256 fingerprint.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Axios</strong>{' '}
              — on 401, one shared refresh call then retry original request.
            </li>
          </ul>
        </AuthCard>
      </div>
    </div>
  );
}
