import { CalendarIcon, CloseIcon, PlusIcon } from './Icons.jsx';
import {
  formatDeadline,
  getDeadlineStatus,
  getProjectStats,
} from '../utils/taskpilotHelpers.js';

export default function ProjectDetailModal({
  project,
  tasks,
  onClose,
  onEditProject,
  onAddTaskForProject,
  onToggleTask,
  onEditTask,
}) {
  if (!project) return null;

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const stats = getProjectStats(project.id, tasks);

  return (
    <div className="tp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="project-detail-title">
      <div className="tp-modal tp-modal-lg">
        <div className="tp-modal-head">
          <div className="tp-detail-title-wrap">
            <span
              className="tp-project-swatch"
              style={{ backgroundColor: project.color }}
            />
            <div>
              <h2 id="project-detail-title">{project.name}</h2>
              <span className="tp-detail-updated">
                Last updated {formatDeadline(project.updatedAt)}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="tp-icon-btn"
            onClick={onClose}
            aria-label="Close project details"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="tp-detail-body">
          <p className="tp-detail-desc">
            {project.description || 'No description added for this project.'}
          </p>

          <div className="tp-detail-metrics">
            <div className="tp-detail-metric">
              <span>Total Tasks</span>
              <strong>{stats.total}</strong>
            </div>
            <div className="tp-detail-metric">
              <span>Completed</span>
              <strong>{stats.completed}</strong>
            </div>
            <div className="tp-detail-metric">
              <span>In Progress</span>
              <strong>{stats.inProgress}</strong>
            </div>
            <div className="tp-detail-metric">
              <span>Completion</span>
              <strong>{stats.percentage}%</strong>
            </div>
          </div>

          <div className="tp-progress-track tp-detail-progress">
            <div
              className="tp-progress-fill"
              style={{
                width: `${stats.percentage}%`,
                backgroundColor: project.color,
              }}
            />
          </div>

          <div className="tp-detail-tasks-head">
            <h3>Project Deliverables ({projectTasks.length})</h3>
            <button
              type="button"
              className="tp-btn tp-btn-primary tp-btn-sm"
              onClick={() => onAddTaskForProject(project.id)}
            >
              <PlusIcon />
              <span>Add Task</span>
            </button>
          </div>

          {projectTasks.length === 0 ? (
            <div className="tp-mini-empty">
              <p>No tasks assigned to this project yet.</p>
            </div>
          ) : (
            <ul className="tp-detail-task-list">
              {projectTasks.map((task) => {
                const deadlineInfo = getDeadlineStatus(task.deadline, task.status);
                return (
                  <li key={task.id} className="tp-detail-task-row">
                    <div className="tp-detail-task-left">
                      <input
                        type="checkbox"
                        className="tp-task-checkbox"
                        checked={task.status === 'Completed'}
                        onChange={() => onToggleTask(task.id)}
                        aria-label={`Toggle ${task.title}`}
                      />
                      <div>
                        <span
                          className={
                            task.status === 'Completed'
                              ? 'tp-detail-task-title is-done'
                              : 'tp-detail-task-title'
                          }
                        >
                          {task.title}
                        </span>
                        <div className="tp-detail-task-sub">
                          <span className={`tp-priority tp-priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                          <span className={`tp-deadline-pill is-${deadlineInfo.code}`}>
                            <CalendarIcon />
                            <span>{deadlineInfo.label}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="tp-btn-link"
                      onClick={() => {
                        onClose();
                        onEditTask(task);
                      }}
                    >
                      Edit
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="tp-modal-actions">
          <button
            type="button"
            className="tp-btn tp-btn-secondary"
            onClick={() => {
              onClose();
              onEditProject(project);
            }}
          >
            Edit Project
          </button>
          <button
            type="button"
            className="tp-btn tp-btn-primary"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
