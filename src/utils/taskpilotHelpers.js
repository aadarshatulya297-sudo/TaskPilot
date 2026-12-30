// Pure helper functions for TaskPilot calculations, filtering, sorting, and validation.

export const PRIORITIES = ['High', 'Medium', 'Low'];
export const STATUSES = ['To Do', 'In Progress', 'Completed'];

export const PROJECT_COLORS = [
  { name: 'Teal', value: '#0d9488' },
  { name: 'Deep Navy', value: '#1e3a8a' },
  { name: 'Coral', value: '#f43f5e' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Slate', value: '#334155' },
  { name: 'Plum', value: '#9333ea' },
];

export const PRIORITY_RANK = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDeadlineStatus(deadline, status) {
  if (!deadline) return { code: 'none', label: 'No deadline' };
  if (status === 'Completed') return { code: 'completed', label: formatDeadline(deadline) };
  const today = todayISO();
  if (deadline < today) return { code: 'overdue', label: `Overdue · ${formatDeadline(deadline)}` };
  if (deadline === today) return { code: 'today', label: 'Due Today' };

  const diffDays = Math.ceil(
    (new Date(`${deadline}T00:00:00`) - new Date(`${today}T00:00:00`)) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 3) {
    return { code: 'soon', label: `In ${diffDays}d · ${formatDeadline(deadline)}` };
  }
  return { code: 'normal', label: formatDeadline(deadline) };
}

export function formatDeadline(dateStr) {
  if (!dateStr) return 'No due date';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getProjectStats(projectId, tasks) {
  const projectTasks = tasks.filter((task) => task.projectId === projectId);
  const total = projectTasks.length;
  const completed = projectTasks.filter((task) => task.status === 'Completed').length;
  const inProgress = projectTasks.filter((task) => task.status === 'In Progress').length;
  const todo = projectTasks.filter((task) => task.status === 'To Do').length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, pending, inProgress, todo, percentage };
}

export function getOverallStats(projects, tasks) {
  const totalProjects = projects.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const todoTasks = tasks.filter((t) => t.status === 'To Do').length;
  const pendingTasks = totalTasks - completedTasks;
  const productivityPercentage = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const today = todayISO();
  const overdueCount = tasks.filter(
    (t) => t.status !== 'Completed' && t.deadline && t.deadline < today
  ).length;

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    inProgressTasks,
    todoTasks,
    pendingTasks,
    productivityPercentage,
    overdueCount,
  };
}

export function filterAndSortPilotTasks(
  tasks,
  {
    searchQuery = '',
    projectFilter = 'all',
    priorityFilter = 'all',
    statusFilter = 'all',
    quickFilter = 'all',
    sortBy = 'deadline-asc',
  }
) {
  const query = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (quickFilter === 'active' && task.status === 'Completed') return false;
    if (quickFilter === 'done' && task.status !== 'Completed') return false;
    if (projectFilter !== 'all' && task.projectId !== projectFilter) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
    if (statusFilter !== 'all' && task.status !== statusFilter) return false;

    if (query) {
      const hay = `${task.title} ${task.description || ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'deadline-asc') {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    }
    if (sortBy === 'deadline-desc') {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return b.deadline.localeCompare(a.deadline);
    }
    if (sortBy === 'priority-high') {
      return (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9);
    }
    if (sortBy === 'priority-low') {
      return (PRIORITY_RANK[b.priority] ?? 9) - (PRIORITY_RANK[a.priority] ?? 9);
    }
    return Number(b.id) - Number(a.id);
  });

  return sorted;
}

export function validateProjectInput({ name, description }) {
  const cleanName = String(name ?? '').trim().replace(/\s+/g, ' ');
  const cleanDescription = String(description ?? '').trim();
  if (!cleanName) {
    return { valid: false, error: 'Project name is required.' };
  }
  if (cleanName.length > 60) {
    return { valid: false, error: 'Project name must be 60 characters or fewer.' };
  }
  if (cleanDescription.length > 220) {
    return { valid: false, error: 'Description must be 220 characters or fewer.' };
  }
  return { valid: true, cleanName, cleanDescription };
}
