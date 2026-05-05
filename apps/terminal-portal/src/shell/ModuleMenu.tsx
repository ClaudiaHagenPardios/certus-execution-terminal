// src/shell/ModuleMenu.tsx
import { useState, useCallback, useEffect, useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useSidebarStore } from '../stores/sidebarStore';
import { useBarSettingsStore } from '../stores/barSettingsStore';
import type { Side } from '../types/sidebar';
import './ModuleMenu.scss';

interface ModuleMenuProps {
  side: Side;
}

const ALL_SIDES: Side[] = ['left', 'right', 'top', 'bottom'];
const SIDE_LABELS: Record<Side, string> = {
  left: 'Left Bar',
  right: 'Right Bar',
  top: 'Top Bar',
  bottom: 'Bottom Bar',
};

export function ModuleMenu({ side }: ModuleMenuProps) {
  const isBarVisible = useSidebarStore((s) => s.isBarVisible(side));
  const items = useSidebarStore(useShallow((s) => s.getItemsBySide(side)));
  const moveItem = useSidebarStore((s) => s.moveItem);
  const hideItem = useSidebarStore((s) => s.hideItem);
  const hideBar = useSidebarStore((s) => s.hideBar);
  const moveBar = useSidebarStore((s) => s.moveBar);
  const allItems = useSidebarStore(useShallow((s) => s.items));

  const [draggingItemId, setDraggingItemId] = useState<string | null>(null);
  const [dropIdx, setDropIdx] = useState<number | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    itemId?: string;
    x: number;
    y: number;
  } | null>(null);
  const [barDragOver, setBarDragOver] = useState<Side | null>(null);

  const pickerRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const showLabels = useBarSettingsStore((s) => s.settings.showLabels);
  const hiddenOnSide = allItems.filter((i) => i.side === side && !i.isVisible);

  // ── Bar Drag Start ────────────────────────────────────────────────
  const handleBarDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/x-certus-from', side);
      setDraggingItemId('__bar__');
    },
    [side],
  );

  const handleBarDragEnd = useCallback(() => {
    setDraggingItemId(null);
    setBarDragOver(null);
  }, []);

  // ── Item Drag & Drop ──────────────────────────────────────────────
  const handleItemDragStart = useCallback(
    (e: React.DragEvent, itemId: string) => {
      e.stopPropagation();
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('application/x-certus-from', side);
      setDraggingItemId(itemId);
    },
    [side],
  );

  const handleItemDragOver = useCallback(
    (e: React.DragEvent, idx: number) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';
      setDropIdx(idx);
    },
    [],
  );

  const handleItemDrop = useCallback(
    (e: React.DragEvent, idx: number) => {
      e.preventDefault();
      e.stopPropagation();
      const fromSide = e.dataTransfer.getData('application/x-certus-from') as Side;
      const itemId = draggingItemId;

      if (fromSide && fromSide !== side) {
        // Bar drag from another side → move entire bar
        moveBar(fromSide, side);
      } else if (itemId && itemId !== '__bar__') {
        // Item reorder within or across bars
        moveItem(itemId, idx);
      }

      setDraggingItemId(null);
      setDropIdx(null);
      setBarDragOver(null);
    },
    [draggingItemId, moveItem, moveBar, side],
  );

  const handleItemDragEnd = useCallback(() => {
    setDraggingItemId(null);
    setDropIdx(null);
  }, []);

  // ── Picker close on outside click ────────────────────────────────
  useEffect(() => {
    if (!showPicker) return;
    const handler = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPicker]);

  // ── Context Menu close on outside click ──────────────────────────
  useEffect(() => {
    if (!contextMenu) return;
    const handler = () => setContextMenu(null);
    document.addEventListener('click', handler, { once: true });
    return () => document.removeEventListener('click', handler);
  }, [contextMenu]);

  // ── Right-click via mousedown ─────────────────────────────────────
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (e.button !== 2) return;
      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;
      const isItemButton = target.closest('[data-item-btn]');
      setContextMenu({
        itemId: isItemButton ? (isItemButton as HTMLElement).dataset.itemBtn : undefined,
        x: e.clientX,
        y: e.clientY,
      });
    },
    [],
  );

  // ── Render ────────────────────────────────────────────────────────
  if (!isBarVisible) return null;

  const isHorizontal = side === 'top' || side === 'bottom';
  const isDraggingBar = draggingItemId === '__bar__';

  const barClass = [
    'module-menu',
    `module-menu--${side}`,
    isHorizontal ? 'module-menu--h' : 'module-menu--v',
    showLabels ? 'module-menu--labels-visible' : '',
    isDraggingBar ? 'module-menu--bar-dragging' : '',
    barDragOver === side ? 'module-menu--bar-drag-over' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={barRef}
      className={barClass}
      draggable
      onMouseDown={handleMouseDown}
      onDragStart={handleBarDragStart}
      onDragEnd={handleBarDragEnd}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setBarDragOver(side);
      }}
      onDragLeave={() => setBarDragOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const fromSide = e.dataTransfer.getData('application/x-certus-from') as Side;
        if (fromSide && fromSide !== side) {
          moveBar(fromSide, side);
        }
        setBarDragOver(null);
        setDraggingItemId(null);
      }}
    >
      {items.map((item, i) => {
        const isDragging = draggingItemId === item.id;
        const showDropBefore = dropIdx === i && !isDragging;

        return (
          <div
            key={item.id}
            className="module-menu__slot"
            onDragOver={(e) => handleItemDragOver(e, i)}
            onDrop={(e) => handleItemDrop(e, i)}
          >
            {showDropBefore && (
              <div className="module-menu__drop-indicator" />
            )}
            <button
              data-item-btn={item.id}
              className={`module-menu__btn ${isDragging ? 'module-menu__btn--dragging' : ''}`}
              draggable
              title={item.label}
              onDragStart={(e) => handleItemDragStart(e, item.id)}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => handleItemDrop(e, i)}
              onDragEnd={handleItemDragEnd}
            >
              <span className="module-menu__btn-icon">{item.icon}</span>
            </button>
            {showLabels && (
              <span className="module-menu__btn-label">{item.label}</span>
            )}
          </div>
        );
      })}

      {/* Drop zone at end */}
      <div
        className="module-menu__slot module-menu__slot--end"
        onDragOver={(e) => handleItemDragOver(e, items.length)}
        onDrop={(e) => handleItemDrop(e, items.length)}
      >
        {dropIdx === items.length && draggingItemId && draggingItemId !== '__bar__' && (
          <div className="module-menu__drop-indicator" />
        )}
      </div>

      {/* Add button */}
      {hiddenOnSide.length > 0 && (
        <div className="module-menu__slot" ref={pickerRef}>
          <button
            className="module-menu__btn module-menu__btn--add"
            title="Add module"
            onClick={() => setShowPicker((v) => !v)}
          >
            +
          </button>
          {showPicker && (
            <div className="module-menu__picker">
              {hiddenOnSide.map((item) => (
                <button
                  key={item.id}
                  className="module-menu__picker-item"
                  onClick={() => {
                    useSidebarStore.getState().showItem(item.id);
                    setShowPicker(false);
                  }}
                  title={`Add ${item.label}`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Context menu */}
      {contextMenu && (
        <div
          className="module-menu__context"
          style={{
            left: Math.min(contextMenu.x, window.innerWidth - 170),
            top: Math.min(contextMenu.y, window.innerHeight - 200),
          }}
        >
          {contextMenu.itemId ? (
            <>
              <div className="module-menu__context-label">
                {items.find((i) => i.id === contextMenu.itemId)?.label ?? 'Item'}
              </div>
              <button
                className="module-menu__context-item module-menu__context-item--danger"
                onClick={() => {
                  hideItem(contextMenu.itemId!);
                  setContextMenu(null);
                }}
              >
                Remove from bar
              </button>
            </>
          ) : (
            <>
              <div className="module-menu__context-label">
                {SIDE_LABELS[side]}
              </div>
              <button
                className="module-menu__context-item module-menu__context-item--danger"
                onClick={() => {
                  hideBar(side);
                  setContextMenu(null);
                }}
              >
                Remove bar
              </button>
              <button
                className="module-menu__context-item"
                onClick={() => {
                  setContextMenu(null);
                  window.dispatchEvent(new CustomEvent('open-bar-settings'));
                }}
              >
                Settings...
              </button>
              <div className="module-menu__context-divider" />
              {ALL_SIDES.filter((s) => s !== side).map((s) => (
                <button
                  key={s}
                  className="module-menu__context-item"
                  onClick={() => {
                    moveBar(side, s);
                    setContextMenu(null);
                  }}
                >
                  {SIDE_LABELS[s]}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
