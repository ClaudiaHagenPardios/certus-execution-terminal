// src/stores/barSettingsStore.ts
import { create } from 'zustand';
import { darkBase, lightBase } from '../theme/themeTokens';

export interface BarSettings {
  iconSize: number;
  iconGap: number;
  barWidth: number;
  barHeight: number;
  topBarHeight: number;
  fontSize: number;
  topFontSize: number;
  showLabels: boolean;
}

// Layout-only defaults — bar colors come from themeTokens (never persisted)
const DEFAULT_SETTINGS: BarSettings = {
  iconSize: 44,
  iconGap: 2,
  barWidth: 52,
  barHeight: 44,
  topBarHeight: 32,
  fontSize: 22,
  topFontSize: 13,
  showLabels: false,
};

const STORAGE_KEY = 'certus_bar_settings';

function loadSettings(): BarSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

type ThemeMode = 'dark' | 'light';

function getBarTokens(mode: ThemeMode) {
  const base = mode === 'light' ? lightBase : darkBase;
  return {
    iconColor: base['--bar-icon-color']!,
    bgColor: base['--bar-bg-color']!,
  };
}

interface BarSettingsStore {
  settings: BarSettings;
  applySettings(partial: Partial<BarSettings>): void;
  resetSettings(): void;
  _applyCssVars(s: BarSettings, themeMode: ThemeMode): void;
}

export const useBarSettingsStore = create<BarSettingsStore>((set, get) => ({
  settings: loadSettings(),

  applySettings(partial: Partial<BarSettings>) {
    const next = { ...get().settings, ...partial };
    set({ settings: next });
    // Persist layout settings only — bar colors come from theme
    const storable: BarSettings = { ...next };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(storable));
    // Re-apply with current theme
    const mode = (window.__certus_theme as ThemeMode) || 'dark';
    get()._applyCssVars(next, mode);
  },

  resetSettings() {
    set({ settings: { ...DEFAULT_SETTINGS } });
    localStorage.removeItem(STORAGE_KEY);
    const mode = (window.__certus_theme as ThemeMode) || 'dark';
    get()._applyCssVars(DEFAULT_SETTINGS, mode);
  },

  _applyCssVars(s: BarSettings, themeMode: ThemeMode) {
    const { iconColor, bgColor } = getBarTokens(themeMode);
    const vars: Record<string, string> = {
      '--bar-icon-size': s.iconSize + 'px',
      '--bar-icon-gap': s.iconGap + 'px',
      '--bar-width': s.barWidth + 'px',
      '--bar-height': s.barHeight + 'px',
      '--bar-top-height': s.topBarHeight + 'px',
      '--bar-icon-color': iconColor,
      '--bar-bg-color': bgColor,
      '--bar-font-size': s.fontSize + 'px',
      '--bar-top-font-size': s.topFontSize + 'px',
      '--bar-show-labels': s.showLabels ? '1' : '0',
    };
    const root = document.documentElement;
    (Object.keys(vars) as (keyof typeof vars)[]).forEach((k) => root.style.setProperty(k, vars[k]));
  },
}));

// Apply on load (dark as default until themeStore rehydrates)
if (typeof document !== 'undefined') {
  const store = useBarSettingsStore.getState();
  store._applyCssVars(store.settings, 'dark');
}
