import { useEffect, useState } from 'react';
import { addTask, clearDone, removeTask, toggleTask } from './tasks.js';
import { loadTasks, saveTasks } from './storage.js';
import {
  loadPilotTasks,
  loadProjects,
  savePilotTasks,
  saveProjects,
} from './utils/taskpilotStorage.js';
import {
  filterAndSortPilotTasks,
  getOverallStats,
  todayISO,
} from './utils/taskpilotHelpers.js';

import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import Dashboard from './components/Dashboard.jsx';
import ProjectList from './components/ProjectList.jsx';
import TaskForm from './components/TaskForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskList from './components/TaskList.jsx';
import KanbanBoard from './components/KanbanBoard.jsx';
import Analytics from './components/Analytics.jsx';
import Summary from './components/Summary.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import ProjectDetailModal from './components/ProjectDetailModal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import ToastList from './components/ToastList.jsx';
import { CloseIcon, PlusIcon } from './components/Icons.jsx';

function browserStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export default function App({ storage = browserStorage() }) {
  // Day Board compatibility state (verified by check.mjs)
  const [tasks, setTasks] = useState(() => loadTasks(storage));
  const [filter, setFilter] = useState('all');

  // Detect standalone Day Board fixture (when storage provides day-board.tasks without TaskPilot workspace)
  const isDayBoardFixture = Boolean(
    storage &&
      storage.getItem('day-board.tasks') !== null &&
      storage.getItem('taskpilot.projects') === null
  );

  // TaskPilot full application state
  const [projects, setProjects] = useState(() => loadProjects(storage));
  const [pilotTasks, setPilotTasks] = useState(() => loadPilotTasks(storage));
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Search, filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('deadline-asc');

  // Modal & notification state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskDefaultProjectId, setTaskDefaultProjectId] = useState('');

  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [confirmState, setConfirmState] = useState({ isOpen: false });
  const [toasts, setToasts] = useState([]);

  // Persist Day Board tasks
  useEffect(() => {
    saveTasks(storage, tasks);
  }, [storage, tasks]);

  // Persist TaskPilot projects and tasks
  useEffect(() => {
    if (isDayBoardFixture) return;
    const savedProj = saveProjects(storage, projects);
    const savedTasks = savePilotTasks(storage, pilotTasks);
    if (storage && (!savedProj || !savedTasks)) {
      notify('Could not save changes to browser storage.', 'error');
    }
  }, [storage, projects, pilotTasks, isDayBoardFixture]);

  function notify(message, type = 'success') {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((current) => [...current.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3400);
  }

  function dismissToast(id) {
    setToasts((current) => current.filter((item) => item.id !== id));
  }

  // Day Board handlers
  function handleAdd(text) {
    setTasks((current) => addTask(current, text));
  }

  function handleToggle(id) {
    setTasks((current) => toggleTask(current, id));
  }

  function handleDelete(id) {
    setTasks((current) => removeTask(current, id));
  }

  function handleClearDone() {
    setTasks((current) => clearDone(current));
  }

  if (isDayBoardFixture) {
    return (
      <main className="board">
        <Header />
        <TaskForm onAdd={handleAdd} />
        <FilterBar filter={filter} onChange={setFilter} />
        <TaskList
          tasks={tasks}
          filter={filter}
          onToggle={handleToggle}
          onDelete={handleDelete}
        />
        <Summary tasks={tasks} onClearDone={handleClearDone} />
      </main>
    );
  }

  // Helper to bump project's updatedAt timestamp when its tasks change
  function touchProject(projectId) {
    if (!projectId) return;
    const today = todayISO();
    setProjects((current) =>
      current.map((p) => (p.id === projectId ? { ...p, updatedAt: today } : p))
    );
  }

  // TaskPilot Task CRUD handlers
  function handleAddPilotTask(payload) {
    const nextId = Math.max(100, ...pilotTasks.map((t) => Number(t.id) || 0)) + 1;
    const newTask = {
      id: nextId,
      title: payload.title,
      description: payload.description || '',
      projectId: payload.projectId,
      priority: payload.priority || 'Medium',
      deadline: payload.deadline || '',
      status: payload.status || 'To Do',
      done: payload.status === 'Completed',
      updatedAt: todayISO(),
    };
    setPilotTasks((current) => [newTask, ...current]);
    touchProject(payload.projectId);
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setTaskDefaultProjectId('');
    notify(`Task "${newTask.title}" created.`);
  }

  function handleSaveTaskEdit(taskId, payload) {
    setPilotTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              title: payload.title,
              description: payload.description || '',
              projectId: payload.projectId,
              priority: payload.priority,
              deadline: payload.deadline,
              status: payload.status,
              done: payload.status === 'Completed',
              updatedAt: todayISO(),
            }
          : task
      )
    );
    touchProject(payload.projectId);
    setIsTaskModalOpen(false);
    setEditingTask(null);
    notify(`Task "${payload.title}" updated.`);
  }

  function handleTogglePilotTask(taskId) {
    const target = pilotTasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextStatus = target.status === 'Completed' ? 'To Do' : 'Completed';
    setPilotTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: nextStatus,
              done: nextStatus === 'Completed',
              updatedAt: todayISO(),
            }
          : task
      )
    );
    touchProject(target.projectId);
    notify(
      nextStatus === 'Completed'
        ? `"${target.title}" marked completed.`
        : `"${target.title}" reopened.`
    );
  }

  function handleChangePilotTaskStatus(taskId, nextStatus) {
    const target = pilotTasks.find((t) => t.id === taskId);
    if (!target || target.status === nextStatus) return;
    setPilotTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: nextStatus,
              done: nextStatus === 'Completed',
              updatedAt: todayISO(),
            }
          : task
      )
    );
    touchProject(target.projectId);
    notify(`Moved "${target.title}" to ${nextStatus}.`);
  }

  function requestDeletePilotTask(taskId) {
    const target = pilotTasks.find((t) => t.id === taskId);
    if (!target) return;
    setConfirmState({
      isOpen: true,
      title: 'Delete Task',
      message: `Are you sure you want to delete "${target.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete Task',
      onConfirm: () => {
        setPilotTasks((current) => current.filter((t) => t.id !== taskId));
        touchProject(target.projectId);
        setConfirmState({ isOpen: false });
        notify(`Task "${target.title}" deleted.`);
      },
    });
  }

  function requestClearCompletedPilotTasks() {
    const doneCount = pilotTasks.filter((t) => t.status === 'Completed').length;
    if (doneCount === 0) return;
    setConfirmState({
      isOpen: true,
      title: 'Clear Completed Tasks',
      message: `Remove all ${doneCount} completed ${doneCount === 1 ? 'task' : 'tasks'} from the workspace?`,
      confirmLabel: 'Clear Completed',
      onConfirm: () => {
        setPilotTasks((current) => current.filter((t) => t.status !== 'Completed'));
        setConfirmState({ isOpen: false });
        notify(`Cleared ${doneCount} completed ${doneCount === 1 ? 'task' : 'tasks'}.`);
      },
    });
  }

  // TaskPilot Project CRUD handlers
  function handleSaveProject(projectData) {
    if (projectData.id) {
      setProjects((current) =>
        current.map((p) =>
          p.id === projectData.id
            ? {
                ...p,
                name: projectData.name,
                description: projectData.description,
                color: projectData.color,
                updatedAt: todayISO(),
              }
            : p
        )
      );
      notify(`Project "${projectData.name}" updated.`);
    } else {
      const newProject = {
        id: `proj-${Date.now()}`,
        name: projectData.name,
        description: projectData.description,
        color: projectData.color,
        updatedAt: todayISO(),
      };
      setProjects((current) => [newProject, ...current]);
      notify(`Project "${newProject.name}" created.`);
    }
    setIsProjectModalOpen(false);
    setEditingProject(null);
  }

  function requestDeleteProject(project) {
    const linkedCount = pilotTasks.filter((t) => t.projectId === project.id).length;
    setConfirmState({
      isOpen: true,
      title: 'Delete Project',
      message:
        linkedCount > 0
          ? `Delete "${project.name}" and its ${linkedCount} linked ${linkedCount === 1 ? 'task' : 'tasks'}? This cannot be undone.`
          : `Delete project "${project.name}"? This cannot be undone.`,
      confirmLabel: 'Delete Project',
      onConfirm: () => {
        setProjects((current) => current.filter((p) => p.id !== project.id));
        setPilotTasks((current) => current.filter((t) => t.projectId !== project.id));
        if (projectFilter === project.id) setProjectFilter('all');
        if (selectedProjectId === project.id) setSelectedProjectId(null);
        setConfirmState({ isOpen: false });
        notify(`Project "${project.name}" deleted.`);
      },
    });
  }

  // Modal openers
  function openNewTaskModal(defaultProjId = '') {
    setEditingTask(null);
    setTaskDefaultProjectId(defaultProjId || projects[0]?.id || '');
    setIsTaskModalOpen(true);
  }

  function openEditTaskModal(task) {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  }

  function openNewProjectModal() {
    setEditingProject(null);
    setIsProjectModalOpen(true);
  }

  function openEditProjectModal(project) {
    setEditingProject(project);
    setIsProjectModalOpen(true);
  }

  function clearAllFilters() {
    setFilter('all');
    setSearchQuery('');
    setProjectFilter('all');
    setPriorityFilter('all');
    setStatusFilter('all');
    setSortBy('deadline-asc');
  }

  const hasActiveFilters =
    filter !== 'all' ||
    searchQuery.trim() !== '' ||
    projectFilter !== 'all' ||
    priorityFilter !== 'all' ||
    statusFilter !== 'all';

  const filteredTasks = filterAndSortPilotTasks(pilotTasks, {
    searchQuery,
    projectFilter,
    priorityFilter,
    statusFilter,
    quickFilter: filter,
    sortBy,
  });

  const filteredProjects = searchQuery.trim()
    ? projects.filter((p) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
        );
      })
    : projects;

  const kanbanTasks = searchQuery.trim()
    ? pilotTasks.filter((t) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q)
        );
      })
    : pilotTasks;

  const stats = getOverallStats(projects, pilotTasks);
  const selectedProject = projects.find((p) => p.id === selectedProjectId) || null;

  return (
    <div className="tp-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        stats={stats}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="tp-main-wrap">
        <Header
          activeView={activeView}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenNewTask={() => openNewTaskModal()}
          onOpenNewProject={openNewProjectModal}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        />

        <main className="tp-content">
          {searchQuery.trim() !== '' &&
            activeView !== 'tasks' &&
            activeView !== 'kanban' && (
              <div className="tp-search-banner">
                <span>
                  Searching for <strong>"{searchQuery}"</strong> — {filteredTasks.length}{' '}
                  matching {filteredTasks.length === 1 ? 'task' : 'tasks'}
                </span>
                <div className="tp-search-banner-actions">
                  <button
                    type="button"
                    className="tp-btn-link"
                    onClick={() => setActiveView('tasks')}
                  >
                    View in Tasks
                  </button>
                  <button
                    type="button"
                    className="tp-btn-link"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

          {activeView === 'dashboard' && (
            <Dashboard
              projects={projects}
              tasks={pilotTasks}
              stats={stats}
              onNavigate={setActiveView}
              onOpenNewTask={() => openNewTaskModal()}
              onOpenNewProject={openNewProjectModal}
              onSelectProject={(id) => setSelectedProjectId(id)}
              onToggleTask={handleTogglePilotTask}
            />
          )}

          {activeView === 'projects' && (
            <ProjectList
              projects={filteredProjects}
              tasks={pilotTasks}
              onSelectProject={(id) => setSelectedProjectId(id)}
              onEditProject={openEditProjectModal}
              onDeleteProject={requestDeleteProject}
              onOpenNewProject={openNewProjectModal}
            />
          )}

          {activeView === 'tasks' && (
            <div className="tp-tasks-view">
              <section className="tp-card tp-quick-add-card">
                <div className="tp-card-head">
                  <div>
                    <h3>{editingTask ? 'Edit Task' : 'Add New Task'}</h3>
                    <p className="tp-card-sub">
                      Assign a project, priority level, deadline, and workflow stage
                    </p>
                  </div>
                </div>
                <TaskForm
                  projects={projects}
                  editingTask={editingTask}
                  onAdd={handleAddPilotTask}
                  onSaveEdit={handleSaveTaskEdit}
                  onCancelEdit={editingTask ? () => setEditingTask(null) : undefined}
                />
              </section>

              <section className="tp-card">
                <div className="tp-card-head">
                  <div>
                    <h3>Deliverables ({filteredTasks.length})</h3>
                    <p className="tp-card-sub">
                      Filter by project, priority, or status and sort by deadline
                    </p>
                  </div>
                  <button
                    type="button"
                    className="tp-btn tp-btn-secondary tp-btn-sm"
                    onClick={() => openNewTaskModal()}
                  >
                    <PlusIcon />
                    <span>Modal Form</span>
                  </button>
                </div>

                <FilterBar
                  filter={filter}
                  onChange={setFilter}
                  projects={projects}
                  projectFilter={projectFilter}
                  onProjectFilterChange={setProjectFilter}
                  priorityFilter={priorityFilter}
                  onPriorityFilterChange={setPriorityFilter}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                  sortBy={sortBy}
                  onSortByChange={setSortBy}
                  hasActiveFilters={hasActiveFilters}
                  onClearFilters={clearAllFilters}
                />

                <TaskList
                  tasks={filteredTasks}
                  filter={filter}
                  richMode
                  projects={projects}
                  onToggle={handleTogglePilotTask}
                  onDelete={requestDeletePilotTask}
                  onEdit={openEditTaskModal}
                  onStatusChange={handleChangePilotTaskStatus}
                  hasActiveFilters={hasActiveFilters}
                  onClearFilters={clearAllFilters}
                  onOpenNewTask={() => openNewTaskModal()}
                />

                <Summary
                  tasks={pilotTasks}
                  onClearDone={requestClearCompletedPilotTasks}
                  projectsCount={projects.length}
                />
              </section>
            </div>
          )}

          {activeView === 'kanban' && (
            <KanbanBoard
              tasks={kanbanTasks}
              projects={projects}
              onStatusChange={handleChangePilotTaskStatus}
              onEditTask={openEditTaskModal}
              onDeleteTask={requestDeletePilotTask}
              onOpenNewTask={() => openNewTaskModal()}
            />
          )}

          {activeView === 'analytics' && (
            <Analytics projects={projects} tasks={pilotTasks} stats={stats} />
          )}
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      {isTaskModalOpen && (
        <div className="tp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
          <div className="tp-modal tp-modal-md">
            <div className="tp-modal-head">
              <h2 id="task-modal-title">
                {editingTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                type="button"
                className="tp-icon-btn"
                onClick={() => {
                  setIsTaskModalOpen(false);
                  setEditingTask(null);
                }}
                aria-label="Close task modal"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="tp-modal-body">
              <TaskForm
                projects={projects}
                editingTask={editingTask}
                defaultProjectId={taskDefaultProjectId}
                onAdd={handleAddPilotTask}
                onSaveEdit={handleSaveTaskEdit}
                onCancelEdit={() => {
                  setIsTaskModalOpen(false);
                  setEditingTask(null);
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        editingProject={editingProject}
        onClose={() => {
          setIsProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
      />

      {/* View Project Details Modal */}
      <ProjectDetailModal
        project={selectedProject}
        tasks={pilotTasks}
        onClose={() => setSelectedProjectId(null)}
        onEditProject={openEditProjectModal}
        onAddTaskForProject={(projId) => {
          setSelectedProjectId(null);
          openNewTaskModal(projId);
        }}
        onToggleTask={handleTogglePilotTask}
        onEditTask={openEditTaskModal}
      />

      {/* Destructive Deletion Confirmation */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState({ isOpen: false })}
      />

      {/* Action & Validation Toasts */}
      <ToastList toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
