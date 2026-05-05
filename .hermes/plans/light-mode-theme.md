# Light Mode — Systematischer Theme-Ausbau

## Ausgangslage

**Was existiert:**
- `src/theme/themes.ts` — 7 Themes (`darkBase` + `lao-light`), `--term-*` CSS Var System
- `src/theme/themeEngine.ts` — 4-Level Inheritance + `applyThemeToDOM()`
- `src/panels/PanelChrome.scss` — 33 Farben, größtenteils hardcoded
- 970 hardcoded Farben über alle SCSS/TSX-Dateien verteilt

**Was fehlt:**
- `lao-light` ist unvollständig (nur 9 von ~22 Variablen)
- Die `--term-*` Variablen werden in SCSS kaum verwendet
- Kein UI-Toggle für Theme-Switch
- Keine `data-theme` oder `class="theme-dark/light"` auf dem Root
- Bar Settings Panel hat keine Theme-Toggles
- Bar ModuleMenu/BarSettingsPanel nutzen keine `--term-*` Variablen

---

## Phase 1 — Theme-Architektur definieren

**1.1** `src/theme/themeStore.ts` erstellen (Zustand)
- `themeMode: 'dark' | 'light'`
- `setTheme(mode)` — toggle + localStorage (`certus_theme_mode`)
- Export: `useThemeStore`
- Beide Themes (`darkBase` + `lightBase`) direkt hier definieren

**1.2** Root-Element bekommt `data-theme="dark|light"` Klasse
- `App.tsx` oder `main.tsx` — bei Mount und Toggle
- CSS-Selektoren werden damit: `[data-theme="dark"] { --term-bg-root: #000; }`

**1.3** `lao-light` in `themes.ts` vervollständigen
- Alle 22 `--term-*` Variablen korrekt für Light Mode definieren
- Light-kompatible Farben für critical/warning/ok/info/accent
- Text muss dunkel sein, Hintergründe hell, Bordern subtil

---

## Phase 2 — CSS Var System erweitern (CSS-Foundation)

**2.1** Vervollständige `--term-*` Palette in `themes.ts`

```
Background:
  --term-bg-root      ← Shell / #root Hintergrund
  --term-bg-panel     ← Window Panels, Karten
  --term-bg-elevated  ← Overlays, Tooltips, Pickers
  --term-bg-hover     ← Hover-Zustand

Border:
  --term-border        ← Standard Border
  --term-border-em     ← Emphasized Border (aktiv, fokussiert)
  --term-border-act     ← Accent/Aktive Border

Text:
  --term-text           ← Primary Text
  --term-text-muted     ← Secondary / Subdued Text
  --term-text-dim       ← Disabled / Placeholder Text

Semantic:
  --term-critical       ← Error, Danger
  --term-warning        ← Warning
  --term-ok             ← Success
  --term-info           ← Info, Links, Accent

Accent:
  --term-accent         ← Primary Accent Color
  --term-accent-muted   ← Accent mit 15% Opacity (Backgrounds)

Font:
  --term-font-mono       ← Monospace Font Stack
  --term-font-size       ← Base Font Size

Bar-specific (bereits vorhanden, bleiben):
  --bar-icon-size, --bar-width, --bar-height, --bar-bg-color, etc.

Panel Accents:
  --panel-N-accent (bereits vorhanden)
```

**2.2** Prüfen welche Variablen in `themes.ts` fehlen:
- `darkBase` definiert 19 Variablen
- `lao-light` überschreibt nur 9
- **Gap: 10 Variablen fehlen in `lao-light`**

---

## Phase 3 — SCSS-Dateien auf CSS Vars umstellen

**3.1** Priorität-Strategie:

```
PRIORITÄT 1 (Shell-Layer — muss zuerst):
  TerminalShell.scss
  ModuleMenu.scss
  BarSettingsPanel.scss
  WorkspaceTabBar.scss
  CommandBar.scss
  LayoutPicker.scss

PRIORITÄT 2 (Window-Layer):
  WindowPanel.scss
  WindowCanvas.scss
  SnapPreview.scss
  PanelSlot.scss

PRIORITÄT 3 (Keyboard/Picker):
  PanelPicker.scss
  MissionControl.scss

PRIORITÄT 4 (Alles andere):
  TopBar.scss, StatusBar.scss, Sidebar.scss,
  ModulePicker.scss, etc.
```

**3.2** Jede SCSS-Datei:
- Hardcoded Farben durch `--term-*` Variablen ersetzen
- **Regel:** Nie `#000`, `#fff`, `#333` etc. direkt verwenden
- **Regel:** `--term-bg-root`, `--term-text`, `--term-border` etc. nutzen

---

## Phase 4 — Theme-Toggle in BarSettingsPanel

**4.1** Theme-Toggle Button hinzufügen:
- Toggle-Button oben im `BarSettingsPanel` (Icon: ☀ / 🌙)
- Ruft `useThemeStore.getState().setTheme()` auf

**4.2** Theme-Switch muss `data-theme` auf `<html>` setzen:
- `document.documentElement.setAttribute('data-theme', mode)`
- `applyThemeToDOM()` mit dem passenden Theme-Vars

---

## Phase 5 — Bar Module Menu Colors

**5.1** `ModuleMenu.scss` — alle harten Farben durch CSS Vars ersetzen

**5.2** `BarSettingsPanel.scss` — alle harten Farben durch CSS Vars ersetzen

**5.3** Bar Icons: Accent-Farbe aus `--term-accent` oder einstellbar

---

## Phase 6 — Verification & Build

**6.1** Build: `npm run build:electron`

**6.2** CDP Smoke Test:
- Theme auf Light setzen
- Prüfen: `--term-bg-root` = `#ffffff` in DOM
- Prüfen: Alle harten Farben durch CSS Vars substituiert

**6.3** Manueller Test:
- Toggle Dark ↔ Light im BarSettingsPanel
- Alle 4 Bars, 5 Window Panels, Keyboard Overlays prüfen

---

## Files die erstellt/geändert werden

```
NEU:
  src/theme/themeStore.ts          ← Zustand Store für Theme Mode
  src/theme/variables.css          ← Optional: CSS File das importiert wird

ÄNDERN:
  src/theme/themes.ts              ← lightBase + lao-light vollständig
  src/theme/themeEngine.ts         ← Optional: light/dark resolve
  src/theme/themeStore.ts          ← setTheme() + localStorage
  src/App.tsx                     ← data-theme auf html + Toggle
  src/shell/BarSettingsPanel.tsx  ← Theme Toggle Button
  src/shell/BarSettingsPanel.scss  ← CSS Vars statt hardcoded
  src/shell/ModuleMenu.scss       ← CSS Vars statt hardcoded
  (alle anderen SCSS: Shell/Window/Keyboard/Picker Layer)
```

---

## Light Theme Farben-Definition

```css
/* Light Mode */
--term-bg-root:      #ffffff;
--term-bg-panel:     #f6f8fa;
--term-bg-elevated:  #ffffff;
--term-bg-hover:     #eaeef2;
--term-border:       #d0d7de;
--term-border-em:    #8c959f;
--term-border-act:   #0969da;
--term-text:         #1f2328;
--term-text-muted:   #656d76;
--term-text-dim:     #8c959f;
--term-critical:     #cf222e;
--term-warning:      #9a6700;
--term-ok:          #1a7f37;
--term-info:         #0969da;
--term-accent:       #0969da;
--term-accent-muted: #0969da1a;
```

---

## Abnahme-Kriterien

1. Toggle im BarSettingsPanel wechselt zwischen Dark ↔ Light
2. `document.documentElement.dataset.theme` = `dark` oder `light`
3. Alle Shell-SCSS-Dateien verwenden `--term-*` Variablen (keine harten Farben)
4. Build erfolgreich
5. Keine visuellen Floats/Brüche im Light Mode
