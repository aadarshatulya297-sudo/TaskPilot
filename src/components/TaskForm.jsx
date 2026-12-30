import { useEffect, useState } from 'react';
import { MAX_LENGTH, cleanText } from '../tasks.js';
import { PRIORITIES, STATUSES, todayISO } from '../utils/taskpilotHelpers.js';

export default function TaskForm({
  onAdd,
  projects,
  editingTask = null,
  onSaveEdit,
  onCancelEdit,
  defaultProjectId = '',
}) {
  const [text, setText] = useState(editingTask ? editingTask.title : '');
  const [error, setError] = useState('');
  const [description, setDescription] = useState(editingTask ? editingTask.description || '' : '');
  const [projectId, setProjectId] = useState(
    editingTask ? editingTask.projectId : defaultProjectId || (projects && projects[0]?.id) || ''
  );
  const [priority, setPriority] = useState(editingTask ? editingTask.priority : 'Medium');
  const [deadline, setDeadline] = useState(editingTask ? editingTask.deadline || '' : todayISO());
  const [status, setStatus] = useState(editingTask ? editingTask.status : 'To Do');

  useEffect(() => {
    if (!projects) return;
    if (editingTask) {
      setText(editingTask.title || '');
      setDescription(editingTask.description || '');
      setProjectId(editingTask.projectId || projects[0]?.id || '');
      setPriority(editingTask.priority || 'Medium');
      setDeadline(editingTask.deadline || '');
      setStatus(editingTask.status || 'To Do');
      setError('');
    } else {
      setText('');
      setDescription('');
      setProjectId(defaultProjectId || projects[0]?.id || '');
      setPriority('Medium');
      setDeadline(todayISO());
      setStatus('To Do');
      setError('');
    }
  }, [editingTask, defaultProjectId, projects]);

  function handleSubmit(event) {
    event.preventDefault();
    let clean;
    try {
      clean = cleanText(text);
    } catch (err) {
      setError(err.message);
      return;
    }

    // Simple Day Board mode (used when no projects prop is passed)
    if (!projects) {
      onAdd(clean);
      setText('');
      setError('');
      return;
    }

    if (projects.length > 0 && !projectId) {
      setError('Please select a project for this task.');
      return;
    }

    const payload = {
      title: clean,
      description: description.trim(),
      projectId: projectId || projects[0]?.id || '',
      priority,
      deadline,
      status,
    };

    if (editingTask && onSaveEdit) {
      onSaveEdit(editingTask.id, payload);
    } else {
      onAdd(payload);
    }

    setText('');
    setDescription('');
    setPriority('Medium');
    setDeadline(todayISO());
    setStatus('To Do');
    setError('');
  }

  if (!projects) {
    return (
      <>
        <form className="new-task" onSubmit={handleSubmit}>
          <label htmlFor="task-text">New task</label>
          <div className="new-task-row">
            <input
              id="task-text"
              type="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={MAX_LENGTH}
              autoComplete="off"
              aria-describedby="task-status"
              aria-invalid={error !== ''}
            />
            <button type="submit">Add</button>
          </div>
        </form>
        <p id="task-status" className="status" role="status">
          {error}
        </p>
      </>
    );
  }

  return (
    <form className="tp-task-form" onSubmit={handleSubmit}>
      <div className="tp-form-grid">
        <div className="tp-field tp-field-full">
          <label htmlFor="task-text">Task Title</label>
          <input
            id="task-text"
            type="text"
            placeholder="e.g., Ship onboarding analytics card"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (error) setError('');
            }}
            maxLength={MAX_LENGTH}
            autoComplete="off"
            aria-describedby="task-status"
            aria-invalid={error !== ''}
          />
        </div>

        <div className="tp-field tp-field-full">
          <label htmlFor="task-desc">Description</label>
          <textarea
            id="task-desc"
            rows="2"
            placeholder="Optional context, acceptance criteria, or notes..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={300}
          />
        </div>

        <div className="tp-field">
          <label htmlFor="task-project">Project</label>
          <select
            id="task-project"
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            {projects.length === 0 ? (
              <option value="">No projects yet</option>
            ) : (
              projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="tp-field">
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="tp-field">
          <label htmlFor="task-deadline">Deadline</label>
          <input
            id="task-deadline"
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />
        </div>

        <div className="tp-field">
          <label htmlFor="task-stage">Status</label>
          <select
            id="task-stage"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p id="task-status" className="tp-form-error" role="status">
        {error}
      </p>

      <div className="tp-form-actions">
        {onCancelEdit && (
          <button
            type="button"
            className="tp-btn tp-btn-secondary"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
        <button type="submit" className="tp-btn tp-btn-primary">
          {editingTask ? 'Save Changes' : 'Add Task'}
        </button>
      </div>
    </form>
  );
}
