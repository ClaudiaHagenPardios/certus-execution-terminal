// src/keyboard/PanelPicker.tsx — + key → open panel picker with "Add Module Bar"
import { useState, useEffect, useCallback, useRef } from 'react';
import { useTerminalStore } from '../stores/terminalStore';
import { useSidebarStore } from '../stores/sidebarStore';
import { MODULE_REGISTRY } from '../modules/registry';
import type { Side } from '../types/sidebar';
import './PanelPicker.scss';

type Tab = 'panels' | 'bars';

export function PanelPicker() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tab, setTab] = useState<Tab>('panels');
  const inputRef = useRef<HTMLInputElement>(null);
  const createPanelWindowAction = useTerminalStore((s) => s.createPanelWindowAction);
  const hideBar = useSidebarStore((s) => s.hideBar);
  const showBar = useSidebarStore((s) => s.showBar);
  const isBarVisible = useSidebarStore((s) => s.isBarVisible);

  useEffect(() => {
    const openHandler = () => { setIsOpen(true); setSearch(''); setSelectedIdx(0); setTab('panels'); };
    const closeHandler = () => { setIsOpen(false); };
    window.addEventListener('open-panel-picker', openHandler);
    window.addEventListener('close-all-overlays', closeHandler);
    return () => {
      window.removeEventListener('open-panel-picker', openHandler);
      window.removeEventListener('close-all-overlays', closeHandler);
    };
  }, []);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 50);
  }, [isOpen]);

  const allModules = Object.values(MODULE_REGISTRY);
  const filtered = search.length > 0
    ? allModules.filter((m) =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.shortName.toLowerCase().includes(search.toLowerCase()) ||
        m.commands.some((c) => c.toLowerCase().startsWith(search.toLowerCase()))
      )
    : allModules;

  const categories = [...new Set(filtered.map((m) => m.category))].sort();
  const flatList = categories.flatMap((cat) => filtered.filter((m) => m.category === cat));

  const BAR_OPTIONS: { side: Side; label: string }[] = [
    { side: 'left', label: 'Add Module Bar — Left' },
    { side: 'right', label: 'Add Module Bar — Right' },
    { side: 'top', label: 'Add Module Bar — Top' },
    { side: 'bottom', label: 'Add Module Bar — Bottom' },
  ];
  const filteredBars = BAR_OPTIONS.filter((b) =>
    !isBarVisible(b.side) && (
      search.length === 0 || b.label.toLowerCase().includes(search.toLowerCase())
    )
  );

  const listItems = tab === 'panels' ? flatList : filteredBars;
  const showBarSection = tab === 'panels' && filteredBars.length > 0;

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, listItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (tab === 'panels' && listItems.length > 0) {
        const module = flatList[selectedIdx];
        if (module) {
          createPanelWindowAction(module.id);
          setIsOpen(false);
        }
      } else if (tab === 'bars') {
        const bar = filteredBars[selectedIdx];
        if (bar) {
          showBar(bar.side);
          setIsOpen(false);
        }
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      setTab((t) => t === 'panels' ? 'bars' : 'panels');
      setSelectedIdx(0);
    }
  }, [tab, flatList, filteredBars, selectedIdx, createPanelWindowAction, showBar, listItems.length]);

  if (!isOpen) return null;

  let itemIdx = 0;

  return (
    <>
      <div className="panel-picker__backdrop" onClick={() => setIsOpen(false)} />
      <div className="panel-picker">
        {/* Tabs */}
        <div className="panel-picker__tabs">
          <button
            className={`panel-picker__tab ${tab === 'panels' ? 'panel-picker__tab--active' : ''}`}
            onClick={() => { setTab('panels'); setSelectedIdx(0); }}
          >
            Panels
          </button>
          <button
            className={`panel-picker__tab ${tab === 'bars' ? 'panel-picker__tab--active' : ''}`}
            onClick={() => { setTab('bars'); setSelectedIdx(0); }}
          >
            Module Bars
          </button>
        </div>

        <input
          ref={inputRef}
          className="panel-picker__search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setSelectedIdx(0); }}
          onKeyDown={handleKeyDown}
          placeholder={tab === 'panels' ? 'Search modules...' : 'Search bars...'}
        />

        <div className="panel-picker__list">
          {tab === 'panels' ? (
            <>
              {categories.map((cat) => (
                <div key={cat}>
                  <div className="panel-picker__category">{cat}</div>
                  {filtered.filter((m) => m.category === cat).map((m) => {
                    const idx = itemIdx++;
                    const isSelected = idx === selectedIdx;
                    return (
                      <div
                        key={m.id}
                        className={`panel-picker__item ${isSelected ? 'panel-picker__item--selected' : ''}`}
                        onClick={() => { createPanelWindowAction(m.id); setIsOpen(false); }}
                      >
                        <span className="panel-picker__item-icon">{m.icon}</span>
                        <div className="panel-picker__item-info">
                          <div className="panel-picker__item-name">{m.name}</div>
                          <div className="panel-picker__item-desc">{m.description}</div>
                        </div>
                        {m.fkey && <span className="panel-picker__item-fkey">{m.fkey}</span>}
                      </div>
                    );
                  })}
                </div>
              ))}
              {showBarSection && filteredBars.length > 0 && (
                <div className="panel-picker__bars-section">
                  <div className="panel-picker__category">Module Bars</div>
                  {filteredBars.map((bar, idx) => {
                    const barIdx = flatList.length + idx;
                    const isSelected = barIdx === selectedIdx;
                    return (
                      <div
                        key={bar.side}
                        className={`panel-picker__item ${isSelected ? 'panel-picker__item--selected' : ''}`}
                        onClick={() => { showBar(bar.side); setIsOpen(false); }}
                      >
                        <span className="panel-picker__item-icon panel-picker__item-icon--bar">&#x229E;</span>
                        <div className="panel-picker__item-info">
                          <div className="panel-picker__item-name">{bar.label}</div>
                          <div className="panel-picker__item-desc">Show the {bar.side} module bar</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <>
              {filteredBars.length === 0 && (
                <div className="panel-picker__empty">
                  {search ? 'No hidden bars match your search.' : 'All bars are already visible.'}
                </div>
              )}
              {filteredBars.map((bar, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <div
                    key={bar.side}
                    className={`panel-picker__item ${isSelected ? 'panel-picker__item--selected' : ''}`}
                    onClick={() => { showBar(bar.side); setIsOpen(false); }}
                  >
                    <span className="panel-picker__item-icon panel-picker__item-icon--bar">&#x229E;</span>
                    <div className="panel-picker__item-info">
                      <div className="panel-picker__item-name">{bar.label}</div>
                      <div className="panel-picker__item-desc">Show the {bar.side} module bar</div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
        <div className="panel-picker__footer">
          [&#8593;&#8595; Navigate] [Enter Open/Select] [Tab Toggle Panels/Bars] [Esc Close]
        </div>
      </div>
    </>
  );
}
