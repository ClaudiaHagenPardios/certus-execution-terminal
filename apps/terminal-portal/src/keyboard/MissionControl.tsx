// src/keyboard/MissionControl.tsx
import { useState, useEffect, useCallback } from 'react';
import { useTerminalStore } from '../stores/terminalStore';
import { MODULE_REGISTRY } from '../modules/registry';
import './MissionControl.scss';

export function MissionControl() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const panelWindows = useTerminalStore((s) => s.panelWindows);
  const panels = useTerminalStore((s) => s.panels);
  const bringToFront = useTerminalStore((s) => s.bringToFront);
  const focusPanelWindow = useTerminalStore((s) => s.focusPanelWindow);
  const closePanelWindow = useTerminalStore((s) => s.closePanelWindow);
  const createPanelWindowAction = useTerminalStore((s) => s.createPanelWindowAction);

  useEffect(() => {
    const toggle = () => setIsOpen((v) => !v);
    const close = () => setIsOpen(false);
    window.addEventListener('toggle-mission-control', toggle);
    window.addEventListener('close-all-overlays', close);
    return () => {
      window.removeEventListener('toggle-mission-control', toggle);
      window.removeEventListener('close-all-overlays', close);
    };
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;
    e.stopImmediatePropagation();
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, panelWindows.length));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIdx === panelWindows.length) {
        createPanelWindowAction('');
        setIsOpen(false);
      } else {
        const win = panelWindows[selectedIdx];
        if (win) {
          bringToFront(win.id);
          focusPanelWindow(win.id);
          if (win.isMinimized) {
            useTerminalStore.getState().restorePanelWindow(win.id);
          }
          setIsOpen(false);
        }
      }
    } else if (e.key === 'q' || e.key === 'Q') {
      e.preventDefault();
      const win = panelWindows[selectedIdx];
      if (win) closePanelWindow(win.id);
    } else if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      setIsOpen(false);
    }
  }, [isOpen, panelWindows, selectedIdx, bringToFront, focusPanelWindow, closePanelWindow, createPanelWindowAction]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!isOpen) return null;

  const thumbW = panelWindows.length > 6 ? 150 : 200;
  const thumbH = panelWindows.length > 6 ? 100 : 140;

  return (
    <div className="mission-control" onClick={(e) => { if (e.target === e.currentTarget) setIsOpen(false); }}>
      {panelWindows.map((win, i) => {
        const panel = panels.find((p) => p.id === win.panelId);
        const moduleName = panel?.moduleId ? (MODULE_REGISTRY[panel.moduleId]?.name ?? panel.moduleId) : 'Empty';
        const isSelected = i === selectedIdx;
        return (
          <div
            key={win.id}
            className={`mission-control__card ${isSelected ? 'mission-control__card--selected' : ''} ${win.isMinimized ? 'mission-control__card--minimized' : ''}`}
            style={{ width: thumbW, height: thumbH }}
            onClick={(e) => {
              e.stopPropagation();
              bringToFront(win.id);
              focusPanelWindow(win.id);
              if (win.isMinimized) useTerminalStore.getState().restorePanelWindow(win.id);
              setIsOpen(false);
            }}
          >
            <div className="mission-control__card-header">
              <span className="mission-control__card-id">[{win.panelId}]</span>
              <span className="mission-control__card-name">{moduleName}</span>
            </div>
            <div className="mission-control__card-body">
              {win.isMinimized ? 'MINIMIZED' : `${win.size.width}x${win.size.height}`}
            </div>
            <div className="mission-control__card-z">z{win.zIndex}</div>
          </div>
        );
      })}
      <div
        className={`mission-control__card mission-control__card--new ${selectedIdx === panelWindows.length ? 'mission-control__card--selected' : ''}`}
        style={{ width: thumbW, height: thumbH }}
        onClick={(e) => { e.stopPropagation(); createPanelWindowAction(''); setIsOpen(false); }}
      >
        <span className="mission-control__card-plus">+</span>
        <span className="mission-control__card-new-label">New Panel</span>
      </div>
      <div className="mission-control__footer">
        [Arrow keys Navigate] [Enter Focus] [Q Close] [Esc/M Exit]
      </div>
    </div>
  );
}
