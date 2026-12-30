import { FILTERS } from '../tasks.js';
import { PRIORITIES, STATUSES } from '../utils/taskpilotHelpers.js';

const LABELS = { all: 'All', active: 'Active', done: 'Done' };

export default function FilterBar({
  filter,
  onChange,
  projects,
  projectFilter = 'all',
  onProjectFilterChange,
  priorityFilter = 'all',
  onPriorityFilterChange,
  statusFilter = 'all',
  onStatusFilterChange,
  sortBy = 'deadline-asc',
  onSortByChange,
  hasActiveFilters = false,
  onClearFilters,
}) {
  const quickFilters = (
    <div className="filters" role="group" aria-label="Show">
      {FILTERS.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={name === filter}
          onClick={() => onChange(name)}
        >
          {LABELS[name]}
        </button>
      ))}
    </div>
  );

  if (!projects) {
    return quickFilters;
  }

  return (
    <div className="tp-filter-toolbar">
      <div className="tp-filter-row">
        {quickFilters}

        <div className="tp-filter-selects">
          <label className="tp-select-group">
            <span>Project</span>
            <select
              aria-label="Filter by project"
              value={projectFilter}
              onChange={(e) => onProjectFilterChange(e.target.value)}
            >
              <option value="all">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </label>

          <label className="tp-select-group">
            <span>Priority</span>
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value)}
            >
              <option value="all">All Priorities</option>
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>

          <label className="tp-select-group">
            <span>Status</span>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="all">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <label className="tp-select-group">
            <span>Sort</span>
            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value)}
            >
              <option value="deadline-asc">Deadline (Earliest)</option>
              <option value="deadline-desc">Deadline (Latest)</option>
              <option value="priority-high">Priority (High → Low)</option>
              <option value="priority-low">Priority (Low → High)</option>
              <option value="newest">Recently Added</option>
            </select>
          </label>

          {hasActiveFilters && (
            <button
              type="button"
              className="tp-clear-filters-btn"
              onClick={onClearFilters}
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
