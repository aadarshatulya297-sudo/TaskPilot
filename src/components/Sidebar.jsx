import {
  AnalyticsIcon,
  CheckSquareIcon,
  CloseIcon,
  DashboardIcon,
  FolderIcon,
  KanbanIcon,
  LogoMark,
} from './Icons.jsx';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
  { id: 'projects', label: 'Projects', icon: FolderIcon },
  { id: 'tasks', label: 'Tasks', icon: CheckSquareIcon },
  { id: 'kanban', label: 'Kanban Board', icon: KanbanIcon },
  { id: 'analytics', label: 'Analytics', icon: AnalyticsIcon },
];

export default function Sidebar({
  activeView,
  onNavigate,
  stats,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && (
        <div
          className="tp-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`tp-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Primary Navigation"
      >
        <div className="tp-sidebar-top">
          <div className="tp-brand">
            <LogoMark size={34} />
            <div>
              <span className="tp-brand-name">TaskPilot</span>
              <span className="tp-brand-tag">Workspace Pro</span>
            </div>
          </div>
          <button
            type="button"
            className="tp-sidebar-close"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <CloseIcon />
          </button>
        </div>

        <nav className="tp-nav">
          <span className="tp-nav-section">Workspace</span>
          <ul className="tp-nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              let badge = null;
              if (item.id === 'projects') badge = stats.totalProjects;
              if (item.id === 'tasks') badge = stats.pendingTasks;

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`tp-nav-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="tp-nav-icon">
                      <Icon />
                    </span>
                    <span className="tp-nav-label">{item.label}</span>
                    {badge !== null && (
                      <span className="tp-nav-badge">{badge}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="tp-sidebar-foot">
          <div className="tp-sidebar-pulse">
            <div className="tp-pulse-head">
              <span>Productivity</span>
              <strong>{stats.productivityPercentage}%</strong>
            </div>
            <div className="tp-pulse-track" aria-hidden="true">
              <div
                className="tp-pulse-fill"
                style={{ width: `${stats.productivityPercentage}%` }}
              />
            </div>
            <p className="tp-pulse-meta">
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
