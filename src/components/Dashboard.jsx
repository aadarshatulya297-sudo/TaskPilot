import {
  ArrowRightIcon,
  CalendarIcon,
  CheckSquareIcon,
  FolderIcon,
  PlusIcon,
} from './Icons.jsx';
import {
  formatDeadline,
  getDeadlineStatus,
  getProjectStats,
} from '../utils/taskpilotHelpers.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard({
  projects,
  tasks,
  stats,
  onNavigate,
  onOpenNewTask,
  onOpenNewProject,
  onSelectProject,
  onToggleTask,
}) {
  const projectMap = new Map(projects.map((p) => [p.id, p]));

  const upcomingTasks = [...tasks]
    .filter((task) => task.status !== 'Completed')
    .sort((a, b) => {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    })
    .slice(0, 5);

  const recentProjects = [...projects]
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
    .slice(0, 4);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (stats.productivityPercentage / 100) * circumference;

  const todoPct = stats.totalTasks ? Math.round((stats.todoTasks / stats.totalTasks) * 100) : 0;
  const progressPct = stats.totalTasks
    ? Math.round((stats.inProgressTasks / stats.totalTasks) * 100)
    : 0;
  const donePct = stats.totalTasks
    ? Math.max(0, 100 - todoPct - progressPct)
    : 0;

  return (
    <div className="tp-dashboard">
      {/* Welcome Banner */}
      <section className="tp-welcome-card">
        <div className="tp-welcome-copy">
          <span className="tp-welcome-badge">Workspace Overview</span>
          <h2>{getGreeting()}, Team Lead</h2>
          <p>
            You have <strong>{stats.pendingTasks}</strong> pending{' '}
            {stats.pendingTasks === 1 ? 'task' : 'tasks'} across{' '}
            <strong>{stats.totalProjects}</strong> active{' '}
            {stats.totalProjects === 1 ? 'project' : 'projects'}.
            {stats.overdueCount > 0
              ? ` ${stats.overdueCount} ${stats.overdueCount === 1 ? 'task needs' : 'tasks need'} immediate attention.`
              : ' All deadlines are currently on track.'}
          </p>
          <div className="tp-welcome-actions">
            <button
              type="button"
              className="tp-btn tp-btn-primary"
              onClick={onOpenNewTask}
            >
              <PlusIcon />
              <span>Create Task</span>
            </button>
            <button
              type="button"
              className="tp-btn tp-btn-ghost-light"
              onClick={() => onNavigate('kanban')}
            >
              <span>Open Kanban</span>
              <ArrowRightIcon />
            </button>
          </div>
        </div>

        <div className="tp-productivity-ring-card">
          <div className="tp-ring-wrap">
            <svg width="128" height="128" viewBox="0 0 128 128" aria-label={`Overall productivity ${stats.productivityPercentage}%`}>
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="rgba(255, 255, 255, 0.14)"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r={radius}
                fill="none"
                stroke="#14b8a6"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform="rotate(-90 64 64)"
                className="tp-ring-progress"
              />
            </svg>
            <div className="tp-ring-center">
              <strong>{stats.productivityPercentage}%</strong>
              <span>Productivity</span>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="tp-kpi-grid" aria-label="Key performance indicators">
        <article className="tp-kpi-card">
          <div className="tp-kpi-label">Total Projects</div>
          <div className="tp-kpi-value">{stats.totalProjects}</div>
          <div className="tp-kpi-foot">Active workspace initiatives</div>
        </article>

        <article className="tp-kpi-card">
          <div className="tp-kpi-label">Total Tasks</div>
          <div className="tp-kpi-value">{stats.totalTasks}</div>
          <div className="tp-kpi-foot">Tracked deliverables</div>
        </article>

        <article className="tp-kpi-card is-teal">
          <div className="tp-kpi-label">Completed Tasks</div>
          <div className="tp-kpi-value">{stats.completedTasks}</div>
          <div className="tp-kpi-foot">{stats.productivityPercentage}% completion rate</div>
        </article>

        <article className="tp-kpi-card is-coral">
          <div className="tp-kpi-label">Pending Tasks</div>
          <div className="tp-kpi-value">{stats.pendingTasks}</div>
          <div className="tp-kpi-foot">
            {stats.inProgressTasks} in progress · {stats.todoTasks} to do
          </div>
        </article>
      </section>

      {/* Productivity Overview Bar */}
      <section className="tp-card tp-overview-card">
        <div className="tp-card-head">
          <div>
            <h3>Productivity Overview</h3>
            <p className="tp-card-sub">
              Live stage breakdown across all tasks in your workspace
            </p>
          </div>
          <button
            type="button"
            className="tp-btn-link"
            onClick={() => onNavigate('analytics')}
          >
            View full analytics
          </button>
        </div>

        <div className="tp-stacked-bar" role="img" aria-label="Task distribution by status">
          {stats.completedTasks > 0 && (
            <div
              className="tp-bar-seg is-done"
              style={{ width: `${donePct}%` }}
              title={`Completed: ${stats.completedTasks}`}
            />
          )}
          {stats.inProgressTasks > 0 && (
            <div
              className="tp-bar-seg is-progress"
              style={{ width: `${progressPct}%` }}
              title={`In Progress: ${stats.inProgressTasks}`}
            />
          )}
          {stats.todoTasks > 0 && (
            <div
              className="tp-bar-seg is-todo"
              style={{ width: `${todoPct}%` }}
              title={`To Do: ${stats.todoTasks}`}
            />
          )}
          {stats.totalTasks === 0 && <div className="tp-bar-seg is-empty" style={{ width: '100%' }} />}
        </div>

        <div className="tp-legend-row">
          <span className="tp-legend-item">
            <i className="tp-dot is-done" /> Completed ({stats.completedTasks})
          </span>
          <span className="tp-legend-item">
            <i className="tp-dot is-progress" /> In Progress ({stats.inProgressTasks})
          </span>
          <span className="tp-legend-item">
            <i className="tp-dot is-todo" /> To Do ({stats.todoTasks})
          </span>
        </div>
      </section>

      {/* Two-Column Detail Grid */}
      <div className="tp-dashboard-split">
        {/* Upcoming Deadlines */}
        <section className="tp-card">
          <div className="tp-card-head">
            <div>
              <h3>Upcoming Deadlines</h3>
              <p className="tp-card-sub">Next deliverables due across projects</p>
            </div>
            <button
              type="button"
              className="tp-btn-link"
              onClick={() => onNavigate('tasks')}
            >
              All tasks
            </button>
          </div>

          {upcomingTasks.length === 0 ? (
            <div className="tp-mini-empty">
              <CheckSquareIcon />
              <p>All caught up! No pending deadlines right now.</p>
            </div>
          ) : (
            <ul className="tp-deadline-list">
              {upcomingTasks.map((task) => {
                const project = projectMap.get(task.projectId);
                const deadlineInfo = getDeadlineStatus(task.deadline, task.status);
                return (
                  <li key={task.id} className="tp-deadline-row">
                    <div className="tp-deadline-left">
                      <input
                        type="checkbox"
                        className="tp-task-checkbox"
                        checked={task.status === 'Completed'}
                        onChange={() => onToggleTask(task.id)}
                        aria-label={`Complete ${task.title}`}
                      />
                      <div>
                        <p className="tp-deadline-title">{task.title}</p>
                        <div className="tp-deadline-sub">
                          {project && (
                            <span className="tp-project-pill">
                              <span
                                className="tp-project-dot"
                                style={{ backgroundColor: project.color }}
                              />
                              {project.name}
                            </span>
                          )}
                          <span className={`tp-priority tp-priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className={`tp-deadline-pill is-${deadlineInfo.code}`}>
                      <CalendarIcon />
                      <span>{deadlineInfo.label}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Recently Updated Projects */}
        <section className="tp-card">
          <div className="tp-card-head">
            <div>
              <h3>Recently Updated Projects</h3>
              <p className="tp-card-sub">Progress snapshot by initiative</p>
            </div>
            <button
              type="button"
              className="tp-btn-link"
              onClick={() => onNavigate('projects')}
            >
              Manage projects
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="tp-mini-empty">
              <FolderIcon />
              <p>No projects created yet.</p>
              <button
                type="button"
                className="tp-btn tp-btn-secondary"
                onClick={onOpenNewProject}
              >
                Create Project
              </button>
            </div>
          ) : (
            <ul className="tp-recent-projects">
              {recentProjects.map((project) => {
                const pStats = getProjectStats(project.id, tasks);
                return (
                  <li key={project.id} className="tp-recent-project-row">
                    <button
                      type="button"
                      className="tp-recent-project-btn"
                      onClick={() => onSelectProject(project.id)}
                    >
                      <div className="tp-recent-project-head">
                        <div className="tp-recent-project-title">
                          <span
                            className="tp-project-swatch"
                            style={{ backgroundColor: project.color }}
                          />
                          <strong>{project.name}</strong>
                        </div>
                        <span className="tp-recent-pct">{pStats.percentage}%</span>
                      </div>
                      <div className="tp-progress-track">
                        <div
                          className="tp-progress-fill"
                          style={{
                            width: `${pStats.percentage}%`,
                            backgroundColor: project.color,
                          }}
                        />
                      </div>
                      <div className="tp-recent-project-meta">
                        <span>
                          {pStats.completed}/{pStats.total} tasks completed
                        </span>
                        <span>Updated {formatDeadline(project.updatedAt)}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
