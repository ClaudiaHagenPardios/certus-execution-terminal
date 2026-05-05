// src/types/sidebar.ts
export type Side = 'left' | 'right' | 'top' | 'bottom';

export interface ModuleMenuItem {
  id: string;
  icon: string;       // Unicode symbol
  label: string;      // tooltip
  side: Side;
  order: number;
  isVisible: boolean;
}

export interface SidebarConfig {
  items: ModuleMenuItem[];
  version: number;
}
