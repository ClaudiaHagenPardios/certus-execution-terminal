import './RightSidebar.scss';

const RIGHT_SIDEBAR_ACTIONS = [
  { id: 'grid',   label: 'GRID',   title: 'Grid Layout',   icon: '⊞' },
  { id: 'snap',   label: 'SNAP',   title: 'Snap Windows',  icon: '⊟' },
  { id: 'full',   label: 'FULL',   title: 'Fullscreen',    icon: '⛶' },
  { id: 'lock',   label: 'LOCK',   title: 'Lock Layout',   icon: '🔒' },
  { id: 'theme',  label: 'THEME',  title: 'Toggle Theme',  icon: '◐' },
  { id: 'pref',   label: 'PREF',   title: 'Preferences',   icon: '⚙' },
  { id: 'info',   label: 'INFO',   title: 'System Info',   icon: 'ⓘ' },
  { id: 'help',   label: 'HELP',   title: 'Help',          icon: '?' },
];

export function RightSidebar() {
  return (
    <div className="right-sidebar">
      <div className="right-sidebar__actions">
        {RIGHT_SIDEBAR_ACTIONS.map((action) => (
          <button
            key={action.id}
            className="right-sidebar__btn"
            title={action.title}
          >
            <span className="right-sidebar__btn-icon">{action.icon}</span>
            <span className="right-sidebar__btn-label">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
