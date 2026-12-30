import { CalendarIcon, EditIcon, TrashIcon } from './Icons.jsx';
import { STATUSES, getDeadlineStatus } from '../utils/taskpilotHelpers.js';

export default function TaskItem({
  task,
  onToggle,
  onDelete,
  richMode = false,
  project,
  onEdit,
  onStatusChange,
}) {
  if (!richMode) {
    return (
      <li className={task.done ? 'task done' : 'task'}>
        <input
          type="checkbox"
          id={`task-${task.id}`}
          checked={task.done}
          onChange={() => onToggle(task.id)}
        />
        <label htmlFor={`task-${task.id}`}>{task.text}</label>
        <button
          type="button"
          className="delete"
          aria-label={`Delete: ${task.text}`}
          onClick={() => onDelete(task.id)}
        >
          Delete
        </button>
      </li>
    );
  }

  const isCompleted = task.status === 'Completed';
  const deadlineInfo = getDeadlineStatus(task.deadline, task.status);
  const priorityClass = `tp-priority tp-priority-${task.priority.toLowerCase()}`;

  return (
    <li className={`tp-task-item ${isCompleted ? 'is-completed' : ''}`}>
      <div className="tp-task-main">
        <input
          type="checkbox"
          className="tp-task-checkbox"
          id={`pilot-task-${task.id}`}
          checked={isCompleted}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${isCompleted ? 'incomplete' : 'completed'}`}
        />

        <div className="tp-task-content">
          <div className="tp-task-title-row">
            <label htmlFor={`pilot-task-${task.id}`} className="tp-task-title">
              {task.title}
            </label>
            <span className={priorityClass}>{task.priority}</span>
          </div>

          {task.description && (
            <p className="tp-task-desc">{task.description}</p>
          )}

          <div className="tp-task-meta">
            {project && (
              <span className="tp-project-pill">
                <span
                  className="tp-project-dot"
                  style={{ backgroundColor: project.color }}
                />
                {project.name}
              </span>
            )}
            <span className={`tp-deadline-pill is-${deadlineInfo.code}`}>
              <CalendarIcon />
              <span>{deadlineInfo.label}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="tp-task-controls">
        <select
          className={`tp-status-select is-${task.status.toLowerCase().replace(/\s+/g, '-')}`}
          aria-label={`Status for ${task.title}`}
          value={task.status}
          onChange={(event) => onStatusChange(task.id, event.target.value)}
        >
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="tp-icon-btn"
          onClick={() => onEdit(task)}
          aria-label={`Edit task ${task.title}`}
          title="Edit task"
        >
          <EditIcon />
        </button>

        <button
          type="button"
          className="tp-icon-btn is-danger"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task ${task.title}`}
          title="Delete task"
        >
          <TrashIcon />
        </button>
      </div>
    </li>
  );
}
