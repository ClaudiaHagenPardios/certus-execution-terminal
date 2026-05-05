// src/shell/BarSettingsPanel.tsx
// Floating panel for bar customization — standalone, NOT part of WindowPanel system
import { useState, useRef, useEffect, useCallback } from 'react';
import { useBarSettingsStore, type BarSettings } from '../stores/barSettingsStore';
import { useThemeStore } from '../theme/themeStore';
import { useTerminalStore } from '../stores/terminalStore';
import './BarSettingsPanel.scss';

export function BarSettingsPanel() {
  const { settings, applySettings, resetSettings } = useBarSettingsStore();
  const { mode, toggle: toggleTheme } = useThemeStore();
  const bringToFront = useTerminalStore((s) => s.bringToFront);

  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ x: 200, y: 100 });
  const [size, setSize] = useState({ width: 320, height: 480 });
  const [zIndex, setZIndex] = useState(200);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [showLabels, setShowLabels] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const nextZIndexRef = useRef(201);

  // Load showLabels from settings
  useEffect(() => {
    setShowLabels(settings.showLabels ?? false);
  }, [settings.showLabels]);

  // Listen for open event
  useEffect(() => {
    const handler = () => {
      setIsOpen(true);
      const z = nextZIndexRef.current++;
      setZIndex(z);
    };
    window.addEventListener('open-bar-settings', handler);
    return () => window.removeEventListener('open-bar-settings', handler);
  }, []);

  // Close on Esc
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen]);

  // Drag
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.bar-settings__content')) return;
    e.preventDefault();
    setIsDragging(true);
    setDragOffset({ x: e.clientX - position.x, y: e.clientY - position.y });
    const z = nextZIndexRef.current++;
    setZIndex(z);
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y });
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [isDragging, dragOffset]);

  // Resize
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = size.width;
    const startH = size.height;
    const onMove = (ev: MouseEvent) => {
      setSize({
        width: Math.max(260, startW + ev.clientX - startX),
        height: Math.max(360, startH + ev.clientY - startY),
      });
    };
    const onUp = () => setIsResizing(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [size]);

  if (!isOpen) return null;

  return (
    <div
      ref={panelRef}
      className="bar-settings"
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex,
      }}
      onMouseDown={() => {
        const z = nextZIndexRef.current++;
        setZIndex(z);
      }}
    >
      {/* Title bar */}
      <div
        className="bar-settings__titlebar"
        onMouseDown={handleDragStart}
      >
        <span className="bar-settings__title">Bar Customization</span>
        <button
          className="bar-settings__theme-toggle"
          onClick={() => toggleTheme()}
          title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
        >
          {mode === 'dark' ? '☀' : '☾'}
        </button>
        <button
          className="bar-settings__close"
          onClick={() => setIsOpen(false)}
        >
          ×
        </button>
      </div>

      {/* Content */}
      <div className="bar-settings__content">
        {/* Toggle: Show Labels */}
        <div className="bar-settings__section">
          <label className="bar-settings__toggle">
            <input
              type="checkbox"
              checked={showLabels}
              onChange={(e) => {
                const next = e.target.checked;
                setShowLabels(next);
                applySettings({ showLabels: next } as Partial<BarSettings>);
              }}
            />
            <span>Show module names</span>
          </label>
        </div>

        {/* Sliders */}
        <div className="bar-settings__section">
          <SettingSlider
            label="Icon Size"
            value={settings.iconSize}
            min={20}
            max={64}
            onChange={(v) => applySettings({ iconSize: v } as Partial<BarSettings>)}
          />
          <SettingSlider
            label="Icon Gap"
            value={settings.iconGap}
            min={0}
            max={16}
            onChange={(v) => applySettings({ iconGap: v } as Partial<BarSettings>)}
          />
          <SettingSlider
            label="Bar Width"
            value={settings.barWidth}
            min={36}
            max={80}
            onChange={(v) => applySettings({ barWidth: v } as Partial<BarSettings>)}
          />
          <SettingSlider
            label="Bar Height"
            value={settings.barHeight}
            min={28}
            max={80}
            onChange={(v) => applySettings({ barHeight: v } as Partial<BarSettings>)}
          />
          <SettingSlider
            label="Top Bar Height"
            value={settings.topBarHeight}
            min={20}
            max={56}
            onChange={(v) => applySettings({ topBarHeight: v } as Partial<BarSettings>)}
          />
          <SettingSlider
            label="Icon Font Size"
            value={settings.fontSize}
            min={12}
            max={40}
            onChange={(v) => applySettings({ fontSize: v } as Partial<BarSettings>)}
          />
        </div>

        {/* Icon Color */}
        <div className="bar-settings__section">
          <div className="bar-settings__label">Icon Color</div>
          <div className="bar-settings__swatches">
            {['#aaa', '#fff', '#f7e202', '#4a9eff', '#e55', '#5f5', '#fa0', '#d0d'].map((c) => (
              <button
                key={c}
                className={`bar-settings__swatch ${settings.iconColor === c ? 'bar-settings__swatch--active' : ''}`}
                style={{ background: c }}
                onClick={() => applySettings({ iconColor: c } as Partial<BarSettings>)}
              />
            ))}
            <input
              type="color"
              className="bar-settings__color-input"
              value={settings.iconColor}
              onChange={(e) => applySettings({ iconColor: e.target.value } as Partial<BarSettings>)}
            />
          </div>
        </div>

        {/* Bar Background */}
        <div className="bar-settings__section">
          <div className="bar-settings__label">Bar Background</div>
          <div className="bar-settings__swatches">
            {['#0a0a0a', '#0e0e0e', '#111', '#151515', '#1a1a1a', '#0f1a2a', '#1a0f1a'].map((c) => (
              <button
                key={c}
                className={`bar-settings__swatch ${settings.barBgColor === c ? 'bar-settings__swatch--active' : ''}`}
                style={{ background: c }}
                onClick={() => applySettings({ barBgColor: c } as Partial<BarSettings>)}
              />
            ))}
          </div>
        </div>

        {/* Reset */}
        <div className="bar-settings__section">
          <button
            className="bar-settings__reset"
            onClick={() => resetSettings()}
          >
            Reset to Defaults
          </button>
        </div>
      </div>

      {/* Resize handle */}
      <div
        className="bar-settings__resize"
        onMouseDown={handleResizeStart}
      />
    </div>
  );
}

// Slider component
function SettingSlider({ label, value, min, max, onChange }: {
  label: string; value: number; min: number; max: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="bar-settings__slider">
      <div className="bar-settings__slider-header">
        <span className="bar-settings__slider-label">{label}</span>
        <span className="bar-settings__slider-value">{value}px</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="bar-settings__range"
      />
    </div>
  );
}
