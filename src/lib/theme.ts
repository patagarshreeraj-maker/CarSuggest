export type Theme = 'light' | 'dark';

const THEME_KEY = 'carsuggest_theme';

export const PAGE_BACKGROUND: Record<Theme, string> = {
  light: '#f7f9fc',
  dark: '#0b1220',
};

export function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const saved = window.localStorage.getItem(THEME_KEY);
  if (saved === 'dark') return 'dark';
  if (saved === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.body.style.background = PAGE_BACKGROUND[theme];
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage can be blocked in private mode */
  }
}
