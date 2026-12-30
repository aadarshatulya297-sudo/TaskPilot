import { EditIcon, TrashIcon } from './Icons.jsx';
import { formatDeadline, getProjectStats } from '../utils/taskpilotHelpers.js';

export default function ProjectCard({
  project,
  tasks,
  onSelect,
  onEdit,
  onDelete,
}) {
  const stats = getProjectStats(project.id, tasks);

  return (
    <article className="tp-project-card">
      <div
        className="tp-project-accent"
        style={{ backgroundColor: project.color }}
      />
      <div className="tp-project-body">
        <div className="tp-project-top">
          <div className="tp-project-title-wrap">
            <span
              className="tp-project-swatch"
              style={{ backgroundColor: project.color }}
            />
            <h3>{project.name}</h3>
          </div>
          <div className="tp-project-actions">
            <button
              type="button"
              className="tp-icon-btn"
              onClick={() => onEdit(project)}
              aria-label={`Edit project ${project.name}`}
              title="Edit project"
            >
              <EditIcon />
            </button>
            <button
              type="button"
              className="tp-icon-btn is-danger"
              onClick={() => onDelete(project)}
              aria-label={`Delete project ${project.name}`}
              title="Delete project"
            >
              <TrashIcon />
            </button>
          </div>
        </div>

        <p className="tp-project-desc">
          {project.description || 'No project description provided yet.'}
        </p>

        <div className="tp-project-progress-wrap">
          <div className="tp-project-progress-head">
            <span>Completion</span>
            <strong>{stats.percentage}%</strong>
          </div>
          <div className="tp-progress-track">
            <div
              className="tp-progress-fill"
              style={{
                width: `${stats.percentage}%`,
                backgroundColor: project.color,
              }}
            />
          </div>
        </div>

        <div className="tp-project-footer">
          <div className="tp-project-counts">
            <span className="tp-count-badge">
              {stats.total} {stats.total === 1 ? 'task' : 'tasks'}
            </span>
            <span className="tp-project-updated">
              Updated {formatDeadline(project.updatedAt)}
            </span>
          </div>
          <button
            type="button"
            className="tp-btn-link"
            onClick={() => onSelect(project.id)}
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}
