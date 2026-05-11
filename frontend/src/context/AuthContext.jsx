import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import api, { getAccessToken, setAccessToken } from '../api/client';

const AuthContext = createContext(null);

/**
 * Provides `user`, token helpers, and bootstrap from refresh cookie + stored access JWT.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* still clear client */
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const hydrateUser = useCallback(async () => {
    const { data } = await api.get('/auth/me');
    if (data?.success && data.data) {
      setUser(data.data);
      return data.data;
    }
    return null;
  }, []);

  /** Run on load: try access token, else silent refresh via httpOnly cookie (handled in interceptor). */
  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const token = getAccessToken();
      try {
        if (token) {
          await hydrateUser();
        } else {
          /** No access token in storage — ask server to rotate from refresh cookie if present */
          const { data } = await api.post('/auth/refresh-token');
          if (data?.data?.accessToken) {
            setAccessToken(data.data.accessToken);
            setUser(data.data.user ?? null);
            if (!data.data.user) await hydrateUser();
          }
        }
      } catch {
        setAccessToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }

    boot();
    return () => {
      cancelled = true;
    };
  }, [hydrateUser]);

  const loginWithTokens = useCallback(
    async (accessToken, nextUser) => {
      setAccessToken(accessToken);
      if (nextUser) setUser(nextUser);
      else await hydrateUser();
    },
    [hydrateUser]
  );

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: !!user,
      loginWithTokens,
      logout,
      refreshUser: hydrateUser,
    }),
    [user, initializing, loginWithTokens, logout, hydrateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
