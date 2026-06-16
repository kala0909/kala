import { useThemeStore } from '@/store/themeStore';

export function useTheme() {
  const { mode, toggle } = useThemeStore();
  return { mode, toggle, isDark: mode === 'dark' };
}
