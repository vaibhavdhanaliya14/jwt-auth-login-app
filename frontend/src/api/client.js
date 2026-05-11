import axios from 'axios';

/** Persists short-lived JWT for tab reloads; rotation keeps this fresh via interceptor. */
const ACCESS_STORAGE_KEY = 'jwt-auth-access-token';

/**
 * Axios instance — `baseURL` is relative so Vite `/api` proxy hits Express in development.
 */
const api = axios.create({
  /** Absolute URL override for prod; dev uses Vite `/api` proxy → http://localhost:5000 */
  baseURL: import.meta.env?.VITE_API_BASE_URL ?? '/api',
  /** Required so httpOnly refresh cookie crosses to the backend (same-origin in dev proxy). */
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let accessTokenMemory =
  typeof localStorage !== 'undefined'
    ? localStorage.getItem(ACCESS_STORAGE_KEY)
    : null;

export function setAccessToken(token) {
  accessTokenMemory = token;
  if (typeof localStorage === 'undefined') return;
  if (token) localStorage.setItem(ACCESS_STORAGE_KEY, token);
  else localStorage.removeItem(ACCESS_STORAGE_KEY);
}

export function getAccessToken() {
  if (accessTokenMemory) return accessTokenMemory;
  if (typeof localStorage !== 'undefined') {
    accessTokenMemory = localStorage.getItem(ACCESS_STORAGE_KEY);
  }
  return accessTokenMemory;
}

api.interceptors.request.use((config) => {
  const t = getAccessToken();
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

/** In-flight refresh promise shared by concurrent 401 responses */
let refreshingPromise = null;

function shouldAttemptRefresh(originalConfig, status) {
  if (status !== 401) return false;
  if (originalConfig.url?.includes('/auth/refresh-token')) return false;
  if (originalConfig.url?.includes('/auth/login')) return false;
  if (originalConfig.url?.includes('/auth/register')) return false;
  if (originalConfig.url?.includes('/auth/forgot-password')) return false;
  if (originalConfig.url?.includes('/auth/reset-password')) return false;
  const authHeader = originalConfig.headers?.Authorization;
  if (authHeader) return true;
  if (originalConfig.url?.includes('/auth/me')) return true;
  return false;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (!original || original._retry) {
      return Promise.reject(error);
    }

    const status = error.response?.status;
    if (!shouldAttemptRefresh(original, status)) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      if (!refreshingPromise) {
        refreshingPromise = api
          .post('/auth/refresh-token')
          .then((res) => {
            const next = res.data?.data?.accessToken;
            if (!next) throw new Error('Refresh response missing accessToken');
            setAccessToken(next);
            return next;
          })
          .finally(() => {
            refreshingPromise = null;
          });
      }

      const token = await refreshingPromise;
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    } catch (e) {
      setAccessToken(null);
      return Promise.reject(e);
    }
  }
);

export default api;
