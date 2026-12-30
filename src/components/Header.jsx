import { CloseIcon, MenuIcon, PlusIcon, SearchIcon } from './Icons.jsx';

const VIEW_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Executive overview of projects, priorities, and velocity',
  },
  projects: {
    title: 'Projects',
    subtitle: 'Organize initiatives, color themes, and milestone progress',
  },
  tasks: {
    title: 'Task Workspace',
    subtitle: 'Create, filter, sort, and track deliverables across teams',
  },
  kanban: {
    title: 'Kanban Board',
    subtitle: 'Visualize workflow stages and move tasks to completion',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Real-time completion rates, priorities, and workload trends',
  },
};

export default function Header({
  title = 'Day Board',
  activeView,
  searchQuery = '',
  onSearchChange,
  onOpenNewTask,
  onOpenNewProject,
  onToggleSidebar,
}) {
  // Compatible with standalone Day Board usage when no TaskPilot props are supplied.
  if (!activeView) {
    return (
      <header className="board-head">
        <img src="favicon.svg" alt="" width="40" height="40" />
        <h1>{title}</h1>
      </header>
    );
  }

  const meta = VIEW_META[activeView] || VIEW_META.dashboard;

  return (
    <header className="tp-header">
      <div className="tp-header-left">
        <button
          type="button"
          className="tp-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </button>
        <div>
          <h1 className="tp-page-title">{meta.title}</h1>
          <p className="tp-page-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="tp-header-actions">
        <div className="tp-search-wrap">
          <span className="tp-search-icon">
            <SearchIcon />
          </span>
          <input
            type="search"
            className="tp-search-input"
            placeholder="Search tasks..."
            aria-label="Search tasks"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="tp-search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        {onOpenNewProject && (
          <button
            type="button"
            className="tp-btn tp-btn-secondary"
            onClick={onOpenNewProject}
          >
            <PlusIcon />
            <span>Project</span>
          </button>
        )}

        {onOpenNewTask && (
          <button
            type="button"
            className="tp-btn tp-btn-primary"
            onClick={onOpenNewTask}
          >
            <PlusIcon />
            <span>New Task</span>
          </button>
        )}
      </div>
    </header>
  );
}
