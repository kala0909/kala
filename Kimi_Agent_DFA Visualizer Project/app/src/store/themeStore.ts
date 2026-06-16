import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  mode: 'light' | 'dark';
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light',
      toggle: () => {
        const newMode = get().mode === 'light' ? 'dark' : 'light';
        set({ mode: newMode });
        document.documentElement.setAttribute('data-theme', newMode);
      },
    }),
    {
      name: 'dfa-visualizer-theme',
    }
  )
);

// Initialize theme on load
const saved = localStorage.getItem('dfa-visualizer-theme');
if (saved) {
  try {
    const parsed = JSON.parse(saved);
    if (parsed.state?.mode) {
      document.documentElement.setAttribute('data-theme', parsed.state.mode);
    }
  } catch { /* ignore */ }
}
