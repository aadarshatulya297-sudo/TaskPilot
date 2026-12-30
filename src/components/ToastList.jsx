import { CloseIcon } from './Icons.jsx';

export default function ToastList({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="tp-toast-stack" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`tp-toast is-${toast.type || 'success'}`}
          role="status"
        >
          <span className="tp-toast-dot" aria-hidden="true" />
          <span className="tp-toast-message">{toast.message}</span>
          <button
            type="button"
            className="tp-toast-close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon />
          </button>
        </div>
      ))}
    </div>
  );
}
