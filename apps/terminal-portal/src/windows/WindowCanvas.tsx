// src/windows/WindowCanvas.tsx — Renders all panel windows with position:absolute
// Spec: TERMINAL_WINDOW_SYSTEM_V5_CONCEPT §2
import { useRef } from 'react';
import { useTerminalStore } from '../stores/terminalStore';
import { WindowPanel } from './WindowPanel';
import { SnapPreview } from './SnapPreview';
import './WindowCanvas.scss';

export function WindowCanvas() {
  const panelWindows = useTerminalStore((s) => s.panelWindows ?? []);
  const canvasRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={canvasRef}
      className="window-canvas"
      style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        minHeight: 0,
        minWidth: 0,
      }}
    >
      {panelWindows
        .filter((win) => !win.isMinimized)
        .map((win) => (
          <WindowPanel key={win.id} window={win} />
        ))}
      <SnapPreview />
    </div>
  );
}
