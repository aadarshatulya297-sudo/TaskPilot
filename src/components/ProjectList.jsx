import ProjectCard from './ProjectCard.jsx';
import { FolderIcon, PlusIcon } from './Icons.jsx';

export default function ProjectList({
  projects,
  tasks,
  onSelectProject,
  onEditProject,
  onDeleteProject,
  onOpenNewProject,
}) {
  return (
    <section className="tp-projects-section">
      <div className="tp-section-toolbar">
        <div>
          <h2 className="tp-section-heading">All Projects ({projects.length})</h2>
          <p className="tp-section-sub">
            Click any project to inspect its deliverables, progress, and team tasks.
          </p>
        </div>
        <button
          type="button"
          className="tp-btn tp-btn-primary"
          onClick={onOpenNewProject}
        >
          <PlusIcon />
          <span>New Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="tp-empty-state">
          <div className="tp-empty-icon">
            <FolderIcon />
          </div>
          <h3>No projects yet</h3>
          <p>
            Organize your work by creating a project with a custom color and description.
          </p>
          <button
            type="button"
            className="tp-btn tp-btn-primary"
            onClick={onOpenNewProject}
          >
            <PlusIcon />
            <span>Create First Project</span>
          </button>
        </div>
      ) : (
        <div className="tp-project-grid">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              tasks={tasks}
              onSelect={onSelectProject}
              onEdit={onEditProject}
              onDelete={onDeleteProject}
            />
          ))}
        </div>
      )}
    </section>
  );
}
