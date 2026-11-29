import { useState, useEffect, useCallback } from 'react';
import { getTheme, saveTheme } from '../lib/storage';

const THEME_CHANGE_EVENT = 'trailtales-theme-change';

export function useDarkMode(): [boolean, () => void] {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return getTheme() === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const handleThemeSync = (event: Event) => {
      const customEvent = event as CustomEvent<'light' | 'dark'>;
      if (customEvent.detail) {
        setIsDark(customEvent.detail === 'dark');
      }
    };

    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === 'trailtales-theme' && (event.newValue === 'dark' || event.newValue === 'light')) {
        setIsDark(event.newValue === 'dark');
      }
    };

    window.addEventListener(THEME_CHANGE_EVENT, handleThemeSync);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, handleThemeSync);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      const nextTheme: 'light' | 'dark' = next ? 'dark' : 'light';
      saveTheme(nextTheme);
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: nextTheme }));
      return next;
    });
  }, []);

  return [isDark, toggleDarkMode];
}

export default useDarkMode;
