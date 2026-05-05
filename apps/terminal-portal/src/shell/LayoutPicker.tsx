// src/shell/LayoutPicker.tsx — L key → choose layout grid
import { useState, useEffect, useCallback } from 'react';
import { useTerminalStore } from '../stores/terminalStore';
import type { LayoutMode } from '../types/terminal';
import './LayoutPicker.scss';

const LAYOUTS: { id: LayoutMode; label: string; rows: number; cols: number }[] = [
  { id: '1x1', label: '1x1', rows: 1, cols: 1 },
  { id: '1x2', label: '1x2', rows: 1, cols: 2 },
  { id: '2x1', label: '2x1', rows: 2, cols: 1 },
  { id: '2x2', label: '2x2', rows: 2, cols: 2 },
  { id: '3x1', label: '3x1', rows: 3, cols: 1 },
  { id: '1x3', label: '1x3', rows: 1, cols: 3 },
  { id: '2x3', label: '2x3', rows: 2, cols: 3 },
  { id: '3x2', label: '3x2', rows: 3, cols: 2 },
];

export function LayoutPicker() {
  const [isOpen, setIsOpen] = useState(false);
  const setLayout = useTerminalStore((s) => s.setLayout);
  const currentLayout = useTerminalStore((s) => s.layout);

  useEffect(() => {
    const handler = () => setIsOpen((v) => !v);
    window.addEventListener('open-layout-picker', handler);
    return () => window.removeEventListener('open-layout-picker', handler);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;
    e.stopImmediatePropagation();
    const idx = LAYOUTS.findIndex((l) => l.id === currentLayout);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = LAYOUTS[(idx + 1) % LAYOUTS.length];
      setLayout(next.id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = LAYOUTS[(idx - 1 + LAYOUTS.length) % LAYOUTS.length];
      setLayout(prev.id);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'Escape' || e.key === 'l' || e.key === 'L') {
      e.preventDefault();
      setIsOpen(false);
    } else {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= LAYOUTS.length) {
        e.preventDefault();
        setLayout(LAYOUTS[num - 1].id);
      }
    }
  }, [isOpen, currentLayout, setLayout]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    const handler = () => setIsOpen(false);
    window.addEventListener('close-all-overlays', handler);
    return () => window.removeEventListener('close-all-overlays', handler);
  }, []);

  if (!isOpen) return null;

  return (
    <div className="layout-picker" onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false); }}>
      <div className="layout-picker__dialog">
        <div className="layout-picker__title">Layout — [{currentLayout.toUpperCase()}]</div>
        <div className="layout-picker__grid">
          {LAYOUTS.map((layout, i) => {
            const isActive = layout.id === currentLayout;
            return (
              <button
                key={layout.id}
                className={`layout-picker__btn ${isActive ? 'layout-picker__btn--active' : ''}`}
                onClick={() => { setLayout(layout.id); setIsOpen(false); }}
              >
                <div
                  className="layout-picker__preview"
                  style={{
                    gridTemplateColumns: `repeat(${layout.cols}, 1fr)`,
                    gridTemplateRows: `repeat(${layout.rows}, 1fr)`,
                  }}
                >
                  {Array.from({ length: layout.rows * layout.cols }).map((_, cellIdx) => (
                    <div key={cellIdx} className="layout-picker__preview-cell" />
                  ))}
                </div>
                <span>{i + 1}. {layout.label}</span>
              </button>
            );
          })}
        </div>
        <div className="layout-picker__footer">
          [&#8592;&#8594;&#8593;&#8595; Navigate] [1-8 Select] [Enter/L Confirm] [Esc Close]
        </div>
      </div>
    </div>
  );
}
