import { X } from 'lucide-react';

export default function ErrorBanner({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="error-banner" role="alert">
      <span>{message}</span>
      {onClose ? (
        <button
          className="icon-button icon-button-small"
          type="button"
          aria-label="Dismiss error"
          onClick={onClose}
        >
          <X size={16} />
        </button>
      ) : null}
    </div>
  );
}
