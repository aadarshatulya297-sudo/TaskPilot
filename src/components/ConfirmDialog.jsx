export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div className="tp-modal-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="tp-modal tp-modal-sm">
        <div className="tp-modal-head">
          <h2 id="confirm-title">{title}</h2>
        </div>
        <p className="tp-confirm-message">{message}</p>
        <div className="tp-modal-actions">
          <button
            type="button"
            className="tp-btn tp-btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="tp-btn tp-btn-danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
