// src/stores/sidebarStore.ts
import { create } from 'zustand';
import type { ModuleMenuItem, Side } from '../types/sidebar';

const STORAGE_KEY = 'certus_sidebar_modules';
const BAR_VISIBILITY_KEY = 'certus_sidebar_bars';

const DEFAULT_ITEMS: ModuleMenuItem[] = [
  // Left
  { id: 'enf',   icon: '\u25C6', label: 'Enforcement',  side: 'left',  order: 0, isVisible: true },
  { id: 'xfer',  icon: '\u21C4', label: 'Transfer',     side: 'left',  order: 1, isVisible: true },
  { id: 'evd',   icon: '\u25A1', label: 'Evidence',     side: 'left',  order: 2, isVisible: true },
  { id: 'port',  icon: '\u2261', label: 'Portfolio',    side: 'left',  order: 3, isVisible: true },
  { id: 'ctrl',  icon: '\u2699', label: 'Control',      side: 'left',  order: 4, isVisible: true },
  { id: 'war',   icon: '\u26A0', label: 'WAR Room',    side: 'left',  order: 5, isVisible: true },
  // Right
  { id: 'grid',  icon: '\u229E', label: 'Grid Layout',  side: 'right', order: 0, isVisible: true },
  { id: 'snap',  icon: '\u229F', label: 'Snap Windows', side: 'right', order: 1, isVisible: true },
  { id: 'full',  icon: '\u25A0', label: 'Fullscreen',   side: 'right', order: 2, isVisible: true },
  { id: 'lock',  icon: '\u25CF', label: 'Lock Layout',  side: 'right', order: 3, isVisible: true },
  { id: 'theme', icon: '\u25CC', label: 'Toggle Theme', side: 'right', order: 4, isVisible: true },
  { id: 'pref',  icon: '\u2699', label: 'Preferences',  side: 'right', order: 5, isVisible: true },
  { id: 'info',  icon: '\u24D8', label: 'Info',        side: 'right', order: 6, isVisible: true },
  { id: 'help',  icon: '?',      label: 'Help',         side: 'right', order: 7, isVisible: true },
  // Top
  { id: 'clock', icon: '\u23F1', label: 'Clock',       side: 'top',   order: 0, isVisible: false },
  // Bottom
  { id: 'stats',    icon: '\u2588', label: 'Status',    side: 'bottom', order: 0, isVisible: false },
  { id: 'progress', icon: '\u25BC', label: 'Progress',   side: 'bottom', order: 1, isVisible: false },
];

function loadFromStorage(): ModuleMenuItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ITEMS;
    const saved: ModuleMenuItem[] = JSON.parse(raw);
    const savedMap = new Map(saved.map((i) => [i.id, i]));
    return DEFAULT_ITEMS.map((d) => {
      const s = savedMap.get(d.id);
      if (!s) return d;
      return { ...d, isVisible: s.isVisible, order: s.order };
    });
  } catch {
    return DEFAULT_ITEMS;
  }
}

function loadBarVisibility(): Record<Side, boolean> {
  try {
    const raw = localStorage.getItem(BAR_VISIBILITY_KEY);
    if (!raw) {
      return { left: true, right: true, top: false, bottom: true };
    }
    return JSON.parse(raw);
  } catch {
    return { left: true, right: true, top: false, bottom: true };
  }
}

interface SidebarStore {
  items: ModuleMenuItem[];
  barVisibility: Record<Side, boolean>;

  // Queries
  getItemsBySide(side: Side): ModuleMenuItem[];
  isBarVisible(side: Side): boolean;

  // Item mutations
  moveItem(id: string, targetOrder: number): void;
  showItem(id: string): void;
  hideItem(id: string): void;
  reorderBySide(side: Side, orderedIds: string[]): void;

  // Bar mutations
  showBar(side: Side): void;
  hideBar(side: Side): void;
  moveBar(fromSide: Side, toSide: Side): void;
  toggleBar(side: Side): void;
}

export const useSidebarStore = create<SidebarStore>((set, get) => ({
  items: loadFromStorage(),
  barVisibility: loadBarVisibility(),

  // ── Queries ────────────────────────────────────────────────────────
  getItemsBySide(side: Side): ModuleMenuItem[] {
    return get()
      .items.filter((i) => i.side === side && i.isVisible)
      .sort((a, b) => a.order - b.order);
  },

  isBarVisible(side: Side): boolean {
    return get().barVisibility[side] ?? true;
  },

  // ── Item mutations ─────────────────────────────────────────────────
  showItem(id: string): void {
    const state = get();
    if (state.items.find((i) => i.id === id)?.isVisible) return;
    const side = state.items.find((i) => i.id === id)?.side;
    const maxOrder = Math.max(
      ...state.items.filter((i) => i.side === side && i.isVisible).map((i) => i.order),
      -1,
    );
    set((s) => {
      const items = s.items.map((i) =>
        i.id === id ? { ...i, isVisible: true, order: maxOrder + 1 } : i,
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return { items };
    });
  },

  hideItem(id: string): void {
    const state = get();
    if (!state.items.find((i) => i.id === id)?.isVisible) return;
    set((s) => {
      const items = s.items.map((i) =>
        i.id === id ? { ...i, isVisible: false } : i,
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return { items };
    });
  },

  moveItem(id: string, targetOrder: number): void {
    const item = get().items.find((i) => i.id === id);
    if (!item) return;
    const side = item.side;
    const sideItems = get()
      .items.filter((i) => i.side === side)
      .sort((a, b) => a.order - b.order);
    const fromIndex = sideItems.findIndex((i) => i.id === id);
    if (fromIndex === -1) return;
    const [moved] = sideItems.splice(fromIndex, 1);
    const clampedTarget = Math.max(0, Math.min(targetOrder, sideItems.length));
    if (moved) sideItems.splice(clampedTarget, 0, moved);
    const updated = sideItems.map((i, idx) => ({ ...i, order: idx }));
    set((s) => {
      const items = s.items.map((i) => updated.find((u) => u.id === i.id) ?? i);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return { items };
    });
  },

  reorderBySide(side: Side, orderedIds: string[]): void {
    set((s) => {
      const items = s.items.map((i) => {
        if (i.side !== side) return i;
        const newOrder = orderedIds.indexOf(i.id);
        return newOrder === -1 ? i : { ...i, order: newOrder };
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      return { items };
    });
  },

  // ── Bar mutations ──────────────────────────────────────────────────
  showBar(side: Side): void {
    set((s) => {
      const barVisibility = { ...s.barVisibility, [side]: true };
      localStorage.setItem(BAR_VISIBILITY_KEY, JSON.stringify(barVisibility));
      return { barVisibility };
    });
  },

  hideBar(side: Side): void {
    set((s) => {
      const barVisibility = { ...s.barVisibility, [side]: false };
      localStorage.setItem(BAR_VISIBILITY_KEY, JSON.stringify(barVisibility));
      return { barVisibility };
    });
  },

  toggleBar(side: Side): void {
    const current = get().barVisibility[side];
    get().hideBar(side);
    if (current) get().showBar(side);
  },

  moveBar(fromSide: Side, toSide: Side): void {
    if (fromSide === toSide) return;
    set((s) => {
      const toSideItems = s.items.filter((i) => i.side === toSide);
      const maxOrder = toSideItems.reduce((max, i) => Math.max(max, i.order), -1);
      let nextOrder = maxOrder + 1;
      const items = s.items.map((i) => {
        if (i.side !== fromSide) return i;
        return { ...i, side: toSide as Side, order: nextOrder++ };
      });
      const barVisibility = { ...s.barVisibility, [fromSide]: false, [toSide]: true };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      localStorage.setItem(BAR_VISIBILITY_KEY, JSON.stringify(barVisibility));
      return { items, barVisibility };
    });
  },
}));
