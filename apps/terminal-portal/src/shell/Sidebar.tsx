import { useTerminalStore } from '../stores/terminalStore';
import './Sidebar.scss';

const DESK_PRESETS = [
  { id: 'desk_enf', label: 'ENF', title: 'Enforcement Desk' },
  { id: 'desk_xfer', label: 'XFER', title: 'Transfer Desk' },
  { id: 'desk_evd', label: 'EVD', title: 'Evidence Desk' },
  { id: 'desk_port', label: 'PORT', title: 'Portfolio Desk' },
  { id: 'desk_ctrl', label: 'CTRL', title: 'Control Desk' },
  { id: 'desk_war', label: 'WAR', title: 'WAR Room' },
] as const;

const DESK_ICONS: Record<string, string> = {
  desk_enf: '⛔',
  desk_xfer: '\u21C4',
  desk_evd: '📋',
  desk_port: '💼',
  desk_ctrl: '🎛',
  desk_war: '⚠',
};

export function Sidebar() {
  const isCollapsed = useTerminalStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useTerminalStore((s) => s.toggleSidebar);
  const createTab = useTerminalStore((s) => s.createTab);
  const registry = useTerminalStore((s) => s.registry);
  const loadModule = useTerminalStore((s) => s.loadModule);
  const activePanelId = useTerminalStore((s) => s.activePanelId);

  const modules = Object.values(registry).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className={`sidebar ${isCollapsed ? 'sidebar--collapsed' : 'sidebar--expanded'}`}>
      <button className="sidebar__toggle" onClick={toggleSidebar} title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
        {isCollapsed ? '\u25B6' : '\u25C0'}
      </button>

      {isCollapsed ? (
        /* Collapsed: vertical icon-only toolbar */
        <div className="sidebar__icon-list">
          {DESK_PRESETS.map((desk) => (
            <button
              key={desk.id}
              className="sidebar__icon-btn"
              onClick={() => createTab('desk', desk.id)}
              title={desk.title}
            >
              <span className="sidebar__icon">{DESK_ICONS[desk.id] || desk.label[0]}</span>
            </button>
          ))}
          <div className="sidebar__divider" />
          {modules.slice(0, 8).map((m) => (
            <button
              key={m.id}
              className="sidebar__icon-btn"
              onClick={() => loadModule(activePanelId, m.id, {})}
              title={m.name}
            >
              <span className="sidebar__icon">{m.icon}</span>
            </button>
          ))}
        </div>
      ) : (
        /* Expanded: full panel */
        <>
          <div className="sidebar__section">
            <div className="sidebar__section-title">Desks</div>
            <div className="sidebar__desk-presets">
              {DESK_PRESETS.map((desk) => (
                <button
                  key={desk.id}
                  className="sidebar__desk-btn"
                  onClick={() => createTab('desk', desk.id)}
                  title={desk.title}
                >
                  {desk.label}
                </button>
              ))}
            </div>
          </div>

          {modules.length > 0 && (
            <div className="sidebar__section">
              <div className="sidebar__section-title">Modules</div>
              <div className="sidebar__module-list">
                {modules.map((m) => (
                  <button
                    key={m.id}
                    className="sidebar__module-btn"
                    onClick={() => loadModule(activePanelId, m.id, {})}
                    title={m.description}
                  >
                    <span className="sidebar__module-icon">{m.icon}</span>
                    <span className="sidebar__module-name">{m.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
