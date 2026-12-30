// Persistence helpers for TaskPilot projects and tasks using browser localStorage.
import { INITIAL_PILOT_TASKS, INITIAL_PROJECTS } from '../data/seedData.js';

export const PROJECTS_KEY = 'taskpilot.projects';
export const PILOT_TASKS_KEY = 'taskpilot.tasks';
export const INITIALIZED_KEY = 'taskpilot.initialized';

function isValidProject(project) {
  return (
    project !== null &&
    typeof project === 'object' &&
    typeof project.id === 'string' &&
    project.id.trim() !== '' &&
    typeof project.name === 'string' &&
    project.name.trim() !== '' &&
    typeof project.color === 'string'
  );
}

function isValidPilotTask(task) {
  return (
    task !== null &&
    typeof task === 'object' &&
    (Number.isInteger(task.id) || typeof task.id === 'string') &&
    typeof task.title === 'string' &&
    task.title.trim() !== '' &&
    typeof task.status === 'string'
  );
}

export function loadProjects(storage) {
  if (!storage) return INITIAL_PROJECTS;
  try {
    const initialized = storage.getItem(INITIALIZED_KEY) === 'true';
    const raw = storage.getItem(PROJECTS_KEY);
    if (raw === null) {
      return initialized ? [] : INITIAL_PROJECTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return initialized ? [] : INITIAL_PROJECTS;
    return parsed.filter(isValidProject);
  } catch {
    return INITIAL_PROJECTS;
  }
}

export function saveProjects(storage, projects) {
  if (!storage) return false;
  try {
    storage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    storage.setItem(INITIALIZED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

export function loadPilotTasks(storage) {
  if (!storage) return INITIAL_PILOT_TASKS;
  try {
    const initialized = storage.getItem(INITIALIZED_KEY) === 'true';
    const raw = storage.getItem(PILOT_TASKS_KEY);
    if (raw === null) {
      return initialized ? [] : INITIAL_PILOT_TASKS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return initialized ? [] : INITIAL_PILOT_TASKS;
    return parsed.filter(isValidPilotTask).map((t) => ({
      ...t,
      done: t.status === 'Completed' || Boolean(t.done),
      priority: ['High', 'Medium', 'Low'].includes(t.priority) ? t.priority : 'Medium',
      status: ['To Do', 'In Progress', 'Completed'].includes(t.status)
        ? t.status
        : t.done
          ? 'Completed'
          : 'To Do',
    }));
  } catch {
    return INITIAL_PILOT_TASKS;
  }
}

export function savePilotTasks(storage, tasks) {
  if (!storage) return false;
  try {
    storage.setItem(PILOT_TASKS_KEY, JSON.stringify(tasks));
    storage.setItem(INITIALIZED_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}
