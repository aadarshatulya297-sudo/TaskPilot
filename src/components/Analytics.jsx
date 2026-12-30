import { PRIORITIES, STATUSES, getProjectStats } from '../utils/taskpilotHelpers.js';

export default function Analytics({ projects, tasks, stats }) {
  const priorityCounts = PRIORITIES.map((priority) => {
    const count = tasks.filter((t) => t.priority === priority).length;
    const pct = stats.totalTasks === 0 ? 0 : Math.round((count / stats.totalTasks) * 100);
    return { priority, count, pct };
  });

  const statusCounts = STATUSES.map((status) => {
    const count = tasks.filter((t) => t.status === status).length;
    const pct = stats.totalTasks === 0 ? 0 : Math.round((count / stats.totalTasks) * 100);
    return { status, count, pct };
  });

  const projectBreakdown = projects.map((project) => ({
    project,
    ...getProjectStats(project.id, tasks),
  }));

  return (
    <div className="tp-analytics">
      {/* Top Analytics KPIs */}
      <section className="tp-kpi-grid">
        <article className="tp-kpi-card">
          <div className="tp-kpi-label">Total Tasks</div>
          <div className="tp-kpi-value">{stats.totalTasks}</div>
          <div className="tp-kpi-foot">Across {stats.totalProjects} projects</div>
        </article>

        <article className="tp-kpi-card is-teal">
          <div className="tp-kpi-label">Completed Tasks</div>
          <div className="tp-kpi-value">{stats.completedTasks}</div>
          <div className="tp-kpi-foot">{stats.productivityPercentage}% overall completion</div>
        </article>

        <article className="tp-kpi-card is-coral">
          <div className="tp-kpi-label">Pending Tasks</div>
          <div className="tp-kpi-value">{stats.pendingTasks}</div>
          <div className="tp-kpi-foot">{stats.overdueCount} overdue</div>
        </article>

        <article className="tp-kpi-card">
          <div className="tp-kpi-label">Completion Rate</div>
          <div className="tp-kpi-value">{stats.productivityPercentage}%</div>
          <div className="tp-kpi-foot">Live productivity index</div>
        </article>
      </section>

      {/* Priority & Status Distributions */}
      <div className="tp-analytics-split">
        <section className="tp-card">
          <div className="tp-card-head">
            <div>
              <h3>Priority Distribution</h3>
              <p className="tp-card-sub">Workload breakdown by urgency level</p>
            </div>
          </div>

          <div className="tp-bar-list">
            {priorityCounts.map(({ priority, count, pct }) => (
              <div key={priority} className="tp-bar-row">
                <div className="tp-bar-row-head">
                  <span className={`tp-priority tp-priority-${priority.toLowerCase()}`}>
                    {priority}
                  </span>
                  <span className="tp-bar-metric">
                    {count} {count === 1 ? 'task' : 'tasks'} ({pct}%)
                  </span>
                </div>
                <div className="tp-progress-track">
                  <div
                    className={`tp-progress-fill tp-fill-${priority.toLowerCase()}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="tp-card">
          <div className="tp-card-head">
            <div>
              <h3>Task Status Distribution</h3>
              <p className="tp-card-sub">Current workflow stage allocation</p>
            </div>
          </div>

          <div className="tp-bar-list">
            {statusCounts.map(({ status, count, pct }) => {
              const slug = status.toLowerCase().replace(/\s+/g, '-');
              return (
                <div key={status} className="tp-bar-row">
                  <div className="tp-bar-row-head">
                    <span className={`tp-status-badge is-${slug}`}>{status}</span>
                    <span className="tp-bar-metric">
                      {count} {count === 1 ? 'task' : 'tasks'} ({pct}%)
                    </span>
                  </div>
                  <div className="tp-progress-track">
                    <div
                      className={`tp-progress-fill tp-fill-${slug}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Project Completion Statistics */}
      <section className="tp-card">
        <div className="tp-card-head">
          <div>
            <h3>Project Completion Statistics</h3>
            <p className="tp-card-sub">
              Detailed progress and remaining tasks for each project
            </p>
          </div>
        </div>

        {projectBreakdown.length === 0 ? (
          <p className="tp-card-sub">No projects available yet.</p>
        ) : (
          <div className="tp-project-stats-table">
            {projectBreakdown.map(({ project, total, completed, inProgress, todo, percentage }) => (
              <div key={project.id} className="tp-stat-project-row">
                <div className="tp-stat-project-info">
                  <span
                    className="tp-project-swatch"
                    style={{ backgroundColor: project.color }}
                  />
                  <div>
                    <strong>{project.name}</strong>
                    <span className="tp-stat-project-sub">
                      {completed} done · {inProgress} in progress · {todo} to do
                    </span>
                  </div>
                </div>
                <div className="tp-stat-project-bar-wrap">
                  <div className="tp-progress-track">
                    <div
                      className="tp-progress-fill"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: project.color,
                      }}
                    />
                  </div>
                  <span className="tp-stat-pct">
                    {percentage}% ({completed}/{total})
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
