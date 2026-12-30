import { useState } from 'react';
import { CalendarIcon, EditIcon, PlusIcon, TrashIcon } from './Icons.jsx';
import { STATUSES, getDeadlineStatus } from '../utils/taskpilotHelpers.js';

const COLUMN_META = {
  'To Do': {
    accent: '#64748b',
    badgeClass: 'is-todo',
    emptyText: 'No tasks waiting in To Do.',
  },
  'In Progress': {
    accent: '#d97706',
    badgeClass: 'is-progress',
    emptyText: 'Nothing actively in progress.',
  },
  Completed: {
    accent: '#0d9488',
    badgeClass: 'is-done',
    emptyText: 'Move finished tasks here.',
  },
};

export default function KanbanBoard({
  tasks,
  projects,
  onStatusChange,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
}) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const projectMap = new Map(projects.map((p) => [p.id, p]));

  function handleDragStart(event, taskId) {
    setDraggedTaskId(taskId);
    event.dataTransfer.setData('text/plain', String(taskId));
    event.dataTransfer.effectAllowed = 'move';
  }

  function handleDragOver(event, status) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  }

  function handleDrop(event, targetStatus) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData('text/plain');
    const numericId = Number(rawId);
    const resolvedId = Number.isNaN(numericId) ? rawId : numericId;
    if (resolvedId) {
      onStatusChange(resolvedId, targetStatus);
    }
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  function handleDragEnd() {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  return (
    <section className="tp-kanban-section">
      <div className="tp-section-toolbar">
        <div>
          <h2 className="tp-section-heading">Workflow Board</h2>
          <p className="tp-section-sub">
            Drag cards between columns or use the quick-move selector on any card.
          </p>
        </div>
        <button
          type="button"
          className="tp-btn tp-btn-primary"
          onClick={onOpenNewTask}
        >
          <PlusIcon />
          <span>Add Task</span>
        </button>
      </div>

      <div className="tp-kanban-grid">
        {STATUSES.map((columnStatus) => {
          const columnTasks = tasks.filter((task) => task.status === columnStatus);
          const meta = COLUMN_META[columnStatus];
          const isOver = dragOverColumn === columnStatus;

          return (
            <div
              key={columnStatus}
              className={`tp-kanban-col ${isOver ? 'is-drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, columnStatus)}
              onDragLeave={() => {
                if (dragOverColumn === columnStatus) setDragOverColumn(null);
              }}
              onDrop={(e) => handleDrop(e, columnStatus)}
            >
              <header className="tp-kanban-col-head">
                <div className="tp-kanban-col-title">
                  <span
                    className="tp-kanban-col-dot"
                    style={{ backgroundColor: meta.accent }}
                  />
                  <h3>{columnStatus}</h3>
                </div>
                <span className={`tp-kanban-count ${meta.badgeClass}`}>
                  {columnTasks.length}
                </span>
              </header>

              <div className="tp-kanban-cards">
                {columnTasks.length === 0 ? (
                  <div className="tp-kanban-empty">
                    <p>{meta.emptyText}</p>
                  </div>
                ) : (
                  columnTasks.map((task) => {
                    const project = projectMap.get(task.projectId);
                    const deadlineInfo = getDeadlineStatus(task.deadline, task.status);
                    const isDragging = draggedTaskId === task.id;
                    const idx = STATUSES.indexOf(task.status);

                    return (
                      <article
                        key={task.id}
                        className={`tp-kanban-card ${isDragging ? 'is-dragging' : ''}`}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onDragEnd={handleDragEnd}
                      >
                        <div className="tp-kanban-card-top">
                          <span className={`tp-priority tp-priority-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                          <div className="tp-kanban-card-icons">
                            <button
                              type="button"
                              className="tp-icon-btn"
                              onClick={() => onEditTask(task)}
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                            >
                              <EditIcon />
                            </button>
                            <button
                              type="button"
                              className="tp-icon-btn is-danger"
                              onClick={() => onDeleteTask(task.id)}
                              aria-label={`Delete ${task.title}`}
                              title="Delete task"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </div>

                        <h4 className="tp-kanban-card-title">{task.title}</h4>
                        {task.description && (
                          <p className="tp-kanban-card-desc">{task.description}</p>
                        )}

                        <div className="tp-kanban-card-meta">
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

                        <div className="tp-kanban-card-move">
                          <label className="tp-move-label">
                            <span>Stage</span>
                            <select
                              aria-label={`Move ${task.title} to stage`}
                              value={task.status}
                              onChange={(e) => onStatusChange(task.id, e.target.value)}
                            >
                              {STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </label>

                          <div className="tp-step-btns">
                            {idx > 0 && (
                              <button
                                type="button"
                                className="tp-step-btn"
                                onClick={() => onStatusChange(task.id, STATUSES[idx - 1])}
                                title={`Move to ${STATUSES[idx - 1]}`}
                              >
                                ←
                              </button>
                            )}
                            {idx < STATUSES.length - 1 && (
                              <button
                                type="button"
                                className="tp-step-btn is-forward"
                                onClick={() => onStatusChange(task.id, STATUSES[idx + 1])}
                                title={`Move to ${STATUSES[idx + 1]}`}
                              >
                                →
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
