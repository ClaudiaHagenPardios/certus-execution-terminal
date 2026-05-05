// src/theme/themeStore.ts
// Central theme state: dark/light mode toggle with localStorage persistence
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { darkBase, lightBase, type ThemeVars } from './themeTokens';

export type ThemeMode = 'dark' | 'light';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  vars: ThemeVars;
}

const STORAGE_KEY = 'certus_theme_mode';

function getVars(mode: ThemeMode): ThemeVars {
  return mode === 'dark' ? darkBase : lightBase;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      vars: darkBase,

      setMode: (mode: ThemeMode) => {
        const vars = getVars(mode);
        applyTheme(mode, vars);
        set({ mode, vars });
      },

      toggle: () => {
        const next: ThemeMode = get().mode === 'dark' ? 'light' : 'dark';
        get().setMode(next);
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const vars = getVars(state.mode);
          applyTheme(state.mode, vars);
          state.vars = vars;
        }
      },
    }
  )
);

/** Apply theme to DOM: set data-theme attribute + CSS custom properties */
function applyTheme(mode: ThemeMode, vars: ThemeVars): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);
  // Expose mode globally so barSettingsStore can derive bar colors from theme
  (window as any).__certus_theme = mode;
  const themeKeys = [
    '--term-bg-root','--term-bg-panel','--term-bg-elevated','--term-bg-hover',
    '--term-bg-input','--term-border','--term-border-em','--term-border-act',
    '--term-text','--term-text-muted','--term-text-dim',
    '--term-critical','--term-warning','--term-ok','--term-info',
    '--term-accent','--term-accent-muted',
  ] as const;
  for (const k of themeKeys) {
    root.style.setProperty(k, vars[k]);
  }
  // Also set bar colors from theme tokens (barSettingsStore reads __certus_theme)
  root.style.setProperty('--bar-bg-color', vars['--bar-bg-color']!);
  root.style.setProperty('--bar-icon-color', vars['--bar-icon-color']!);
}

/** Apply bar settings CSS vars on top of theme */
export function applyBarSettings(vars: Record<string, string>): void {
  const root = document.documentElement;
  const barKeys = [
    '--bar-icon-size','--bar-icon-gap','--bar-width','--bar-height',
    '--bar-bg-color','--bar-icon-color','--bar-top-height',
    '--bar-font-size','--bar-top-font-size','--bar-show-labels',
  ] as const;
  for (const k of barKeys) {
    if (vars[k] !== undefined) {
      root.style.setProperty(k, vars[k]);
    }
  }
}
