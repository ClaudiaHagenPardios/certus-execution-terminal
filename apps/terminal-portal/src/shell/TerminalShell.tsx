import './TerminalShell.scss';

import { useEffect } from 'react';
import { useTerminalStore } from '../stores/terminalStore';
import { WindowCanvas } from '../windows/WindowCanvas';
import { WorkspaceTabBar } from './WorkspaceTabBar';
import { ModuleMenu } from './ModuleMenu';
import { createPanelWindow } from '../windows/types';
import { calculateGridPositions } from '../windows/snapEngine';

export function TerminalShell() {
  const panelWindows = useTerminalStore((s) => s.panelWindows);

  // Init panel windows from panels on mount
  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      const store = useTerminalStore.getState();
      if (store.panelWindows.length > 0) return;

      const canvas = document.querySelector('.shell__center') as HTMLElement;
      const w = canvas?.offsetWidth || window.innerWidth - 88;
      const h = canvas?.offsetHeight || window.innerHeight;
      if (w < 50 || h < 50) return;

      const cells = calculateGridPositions(store.layout, w, h);
      const windows = store.panels.map((panel, i) => {
        const cell = cells[i];
        return createPanelWindow(
          panel.id,
          cell ? cell.position : { x: 20 + i * 30, y: 20 + i * 30 },
          cell ? cell.size : { width: Math.floor(w / 2), height: Math.floor(h / 2) },
          i + 1,
        );
      });
      useTerminalStore.setState({ panelWindows: windows, nextZIndex: windows.length + 1 });
    });
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="shell">
      {/* Main row: left + center + right */}
      <div className="shell__row">
        {/* LEFT module menu */}
        <ModuleMenu side="left" />

        {/* CENTER: top bar + TabBar + window canvas */}
        <div className="shell__center">
          {/* Top bar — ABOVE WorkspaceTabBar */}
          <ModuleMenu side="top" />
          <WorkspaceTabBar />
          <WindowCanvas />
        </div>

        {/* RIGHT module menu */}
        <ModuleMenu side="right" />
      </div>

      {/* BOTTOM module menu — full width */}
      <div className="shell__bottom">
        <ModuleMenu side="bottom" />
      </div>
    </div>
  );
}
