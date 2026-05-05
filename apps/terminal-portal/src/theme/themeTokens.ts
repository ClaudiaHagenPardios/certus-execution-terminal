// src/theme/themeTokens.ts
// Complete token definitions for dark and light themes
// All color decisions live here — no hardcoded colors in SCSS files

export type ThemeVars = Record<string, string>;

export const darkBase: ThemeVars = {
  // Background
  '--term-bg-root':     '#000000',
  '--term-bg-panel':    '#000000',
  '--term-bg-elevated': '#111111',
  '--term-bg-hover':    '#1a1a1a',
  '--term-bg-input':    '#0d0d0d',

  // Border
  '--term-border':      '#2a2a2a',
  '--term-border-em':    '#444444',
  '--term-border-act':  '#4a9eff',

  // Text
  '--term-text':        '#e0e0e0',
  '--term-text-muted':  '#808080',
  '--term-text-dim':    '#555555',

  // Semantic
  '--term-critical':    '#cc3333',
  '--term-warning':     '#cc9900',
  '--term-ok':          '#33aa55',
  '--term-info':        '#4a9eff',

  // Accent
  '--term-accent':      '#4a9eff',
  '--term-accent-muted':'#4a9eff22',

  // Font
  '--term-font-mono':  "'Consolas', 'Menlo', 'Monaco', 'Courier New', monospace",
  '--term-font-size':  '13px',

  // Bar-specific (remain from barSettingsStore)
  '--bar-icon-size':   '44px',
  '--bar-icon-gap':    '2px',
  '--bar-width':       '52px',
  '--bar-height':      '44px',
  '--bar-bg-color':   '#0a0a0a',
  '--bar-icon-color':  '#aaa',
  '--bar-top-height':  '32px',
  '--bar-font-size':   '22px',
  '--bar-top-font-size':'13px',
  '--bar-show-labels': '0',

  // Panel Accents
  '--panel-1-accent':  '#4a9eff',
  '--panel-2-accent':  '#4a9eff',
  '--panel-3-accent':  '#4a9eff',
  '--panel-4-accent':  '#4a9eff',
  '--panel-5-accent':  '#4a9eff',
  '--panel-6-accent':  '#4a9eff',

  // Shadow
  '--term-shadow-panel': '0 4px 16px rgba(0,0,0,0.5)',
  '--term-bg-overlay':   'rgba(0,0,0,0.6)',

  // Inline highlights
  '--term-hover':       '#1a1a1a',
};

export const lightBase: ThemeVars = {
  // Background — clean, high-contrast white
  '--term-bg-root':     '#ffffff',
  '--term-bg-panel':    '#f6f8fa',
  '--term-bg-elevated': '#ffffff',
  '--term-bg-hover':    '#eaeef2',
  '--term-bg-input':    '#f6f8fa',

  // Border — subtle, legible
  '--term-border':      '#d0d7de',
  '--term-border-em':   '#8c959f',
  '--term-border-act':  '#0969da',

  // Text — dark, high contrast
  '--term-text':        '#1f2328',
  '--term-text-muted':  '#656d76',
  '--term-text-dim':    '#8c959f',

  // Semantic — vivid for light backgrounds
  '--term-critical':    '#cf222e',
  '--term-warning':     '#9a6700',
  '--term-ok':         '#1a7f37',
  '--term-info':        '#0969da',

  // Accent — GitHub-style blue
  '--term-accent':      '#0969da',
  '--term-accent-muted':'#0969da1a',

  // Font
  '--term-font-mono':  "'Consolas', 'Menlo', 'Monaco', 'Courier New', monospace",
  '--term-font-size':  '13px',

  // Bar-specific — light bars
  '--bar-icon-size':   '44px',
  '--bar-icon-gap':    '2px',
  '--bar-width':       '52px',
  '--bar-height':      '44px',
  '--bar-bg-color':   '#f6f8fa',
  '--bar-icon-color':  '#1f2328',
  '--bar-top-height':  '32px',
  '--bar-font-size':   '22px',
  '--bar-top-font-size':'13px',
  '--bar-show-labels': '0',

  // Panel Accents — subtle for light
  '--panel-1-accent':  '#0969da',
  '--panel-2-accent':  '#0969da',
  '--panel-3-accent':  '#0969da',
  '--panel-4-accent':  '#0969da',
  '--panel-5-accent':  '#0969da',
  '--panel-6-accent':  '#0969da',

  // Shadow — lighter for light theme
  '--term-shadow-panel': '0 4px 16px rgba(0,0,0,0.15)',
  '--term-bg-overlay':   'rgba(0,0,0,0.3)',

  // Inline highlights
  '--term-hover':       '#eaeef2',
};
