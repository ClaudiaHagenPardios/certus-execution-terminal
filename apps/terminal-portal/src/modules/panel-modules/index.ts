// src/modules/panel-modules/index.ts
import type { ComponentType } from 'react';
import { PositionDetailModule } from './PositionDetailModule';
import { BookGridModule } from './BookGridModule';

export const PANEL_MODULES: Record<string, { component: ComponentType; name: string }> = {
  'position-detail': { component: PositionDetailModule, name: 'Position Detail' },
  'book-grid': { component: BookGridModule, name: 'Book Grid' },
};

export { PlaceholderModule } from './PlaceholderModule';
