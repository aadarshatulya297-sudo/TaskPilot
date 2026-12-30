import { leftText } from '../tasks.js';

export default function Summary({ tasks, onClearDone, projectsCount }) {
  const normalized = tasks.map((task) => ({
    ...task,
    done: task.status ? task.status === 'Completed' : Boolean(task.done),
  }));
  const anyDone = normalized.some((task) => task.done);
  const completedCount = normalized.filter((task) => task.done).length;
  const totalCount = normalized.length;
  const rate = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  if (projectsCount === undefined) {
    return (
      <footer className="board-foot">
        <p>{leftText(normalized)}</p>
        {anyDone && (
          <button type="button" className="link-button" onClick={onClearDone}>
            Clear done
          </button>
        )}
      </footer>
    );
  }

  return (
    <footer className="tp-summary-bar">
      <div className="tp-summary-stats">
        <p className="tp-summary-text">{leftText(normalized)}</p>
        <span className="tp-summary-pill">
          {projectsCount} {projectsCount === 1 ? 'Project' : 'Projects'}
        </span>
        <span className="tp-summary-pill tp-summary-pill-teal">
          {rate}% Complete
        </span>
      </div>
      {anyDone && (
        <button type="button" className="tp-btn-link" onClick={onClearDone}>
          Clear completed ({completedCount})
        </button>
      )}
    </footer>
  );
}
