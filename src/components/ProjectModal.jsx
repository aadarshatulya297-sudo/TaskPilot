import { useEffect, useState } from 'react';
import { CloseIcon } from './Icons.jsx';
import { PROJECT_COLORS, validateProjectInput } from '../utils/taskpilotHelpers.js';

export default function ProjectModal({
  isOpen,
  editingProject,
  onClose,
  onSave,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(PROJECT_COLORS[0].value);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingProject) {
      setName(editingProject.name || '');
      setDescription(editingProject.description || '');
      setColor(editingProject.color || PROJECT_COLORS[0].value);
    } else {
      setName('');
      setDescription('');
      setColor(PROJECT_COLORS[0].value);
    }
    setError('');
  }, [isOpen, editingProject]);

  if (!isOpen) return null;

  function handleSubmit(event) {
    event.preventDefault();
    const check = validateProjectInput({ name, description });
    if (!check.valid) {
      setError(check.error);
      return;
    }

    onSave({
      id: editingProject?.id,
      name: check.cleanName,
      description: check.cleanDescription,
      color,
    });
  }

  return (
    <div className="tp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
      <div className="tp-modal">
        <div className="tp-modal-head">
          <h2 id="project-modal-title">
            {editingProject ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button
            type="button"
            className="tp-icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="tp-modal-form">
          <div className="tp-field">
            <label htmlFor="project-name">Project Name</label>
            <input
              id="project-name"
              type="text"
              placeholder="e.g., Customer Portal Redesign"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              maxLength={60}
              autoFocus
            />
          </div>

          <div className="tp-field">
            <label htmlFor="project-desc">Description</label>
            <textarea
              id="project-desc"
              rows="3"
              placeholder="Summarize project scope, milestones, or goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={220}
            />
          </div>

          <div className="tp-field">
            <span className="tp-field-label">Project Color</span>
            <div className="tp-color-grid" role="radiogroup" aria-label="Project color">
              {PROJECT_COLORS.map((swatch) => {
                const selected = color === swatch.value;
                return (
                  <button
                    key={swatch.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={swatch.name}
                    title={swatch.name}
                    className={`tp-color-swatch ${selected ? 'is-selected' : ''}`}
                    style={{ backgroundColor: swatch.value }}
                    onClick={() => setColor(swatch.value)}
                  />
                );
              })}
            </div>
          </div>

          {error && (
            <p className="tp-form-error" role="status">
              {error}
            </p>
          )}

          <div className="tp-modal-actions">
            <button
              type="button"
              className="tp-btn tp-btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button type="submit" className="tp-btn tp-btn-primary">
              {editingProject ? 'Save Project' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
