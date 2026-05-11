import { useCallback, useEffect, useState } from 'react';

const KEY = 'jwt-auth-theme';

/**
 * Class-based dark mode for Tailwind (`dark` on <html>).
 */
export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    if (typeof localStorage === 'undefined') return 'light';
    return localStorage.getItem(KEY) || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(KEY, theme);
  }, [theme]);

  const toggle = useCallback(() => {
    setThemeState((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme: setThemeState, toggle };
}
