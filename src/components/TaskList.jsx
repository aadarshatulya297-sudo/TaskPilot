import TaskItem from './TaskItem.jsx';
import { filterTasks } from '../tasks.js';
import { CheckSquareIcon } from './Icons.jsx';

const EMPTY = {
  all: 'Nothing here yet. Add your first task above.',
  active: 'Nothing left to do.',
  done: 'Nothing ticked off yet.',
};

export default function TaskList({
  tasks,
  filter = 'all',
  onToggle,
  onDelete,
  richMode = false,
  projects = [],
  onEdit,
  onStatusChange,
  hasActiveFilters = false,
  onClearFilters,
  onOpenNewTask,
}) {
  if (!richMode) {
    const shown = filterTasks(tasks, filter);

    if (shown.length === 0) {
      return <p className="empty">{EMPTY[filter]}</p>;
    }

    return (
      <ul className="task-list">
        {shown.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        ))}
      </ul>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="tp-empty-state">
        <div className="tp-empty-icon">
          <CheckSquareIcon />
        </div>
        <h3>{hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}</h3>
        <p>
          {hasActiveFilters
            ? 'Try adjusting your search query, project, priority, or status filters.'
            : 'Create your first task to start tracking deadlines and progress.'}
        </p>
        <div className="tp-empty-actions">
          {hasActiveFilters && onClearFilters && (
            <button
              type="button"
              className="tp-btn tp-btn-secondary"
              onClick={onClearFilters}
            >
              Clear Filters
            </button>
          )}
          {onOpenNewTask && (
            <button
              type="button"
              className="tp-btn tp-btn-primary"
              onClick={onOpenNewTask}
            >
              Add Task
            </button>
          )}
        </div>
      </div>
    );
  }

  const projectMap = new Map(projects.map((p) => [p.id, p]));

  return (
    <ul className="tp-task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          richMode
          project={projectMap.get(task.projectId)}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
          onStatusChange={onStatusChange}
        />
      ))}
    </ul>
  );
}
