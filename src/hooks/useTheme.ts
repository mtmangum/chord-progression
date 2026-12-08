import { useLayoutEffect, useState } from 'react';

export const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark (green)' },
  { value: 'slate-blue', label: 'Slate blue' },
  { value: 'warm-amber', label: 'Warm amber' },
  { value: 'soft-violet', label: 'Soft violet' },
  { value: 'graphite', label: 'Graphite' },
] as const;
export type ThemePreference = typeof themeOptions[number]['value'];

function isThemePreference(value: unknown): value is ThemePreference {
  return themeOptions.some(option => option.value === value);
}
const storageKey = 'chord-atlas-theme';

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(storageKey);
    if (isThemePreference(stored)) return stored;
  } catch { /* The theme still works when browser storage is disabled. */ }
  return 'system';
}

export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readPreference);
  useLayoutEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      document.documentElement.dataset.theme = preference === 'system'
        ? (system.matches ? 'dark' : 'light') : preference;
    };
    apply();
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [preference]);

  const changeTheme = (next: ThemePreference) => {
    setPreference(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch { /* Keep the selected theme for this session. */ }
  };
  return { preference, changeTheme };
}
