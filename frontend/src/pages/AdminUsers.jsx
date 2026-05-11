import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import AuthCard from '../components/AuthCard';
import { toastApiError } from '../utils/toastErrors';

export default function AdminUsers() {
  const { user, initializing } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/admin/users');
        if (!cancelled && data.success && data.data?.users) {
          setUsers(data.data.users);
        }
      } catch (err) {
        toastApiError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (initializing) return null;

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <AuthCard
        title="Admin • Users"
        subtitle="Demonstrates admin-only JWT claims + route protection on API and UI."
      >
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent dark:border-indigo-400" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                    Name
                  </th>
                  <th className="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                    Email
                  </th>
                  <th className="py-3 pr-4 font-semibold text-slate-700 dark:text-slate-200">
                    Role
                  </th>
                  <th className="py-3 font-semibold text-slate-700 dark:text-slate-200">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={String(u._id ?? u.id)}
                    className="border-b border-slate-100 dark:border-slate-800"
                  >
                    <td className="py-3 pr-4 text-slate-900 dark:text-slate-100">
                      {u.name}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                      {u.email}
                    </td>
                    <td className="py-3 pr-4 capitalize text-indigo-600 dark:text-indigo-400">
                      {u.role}
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AuthCard>
    </div>
  );
}
