import { useEffect } from 'react';

export const Spinner = ({ label = 'Loading…' }) => (
  <div className="spinner-wrap" role="status"><span className="spinner" aria-hidden="true" />{label}</div>
);

export const Alert = ({ children, type = 'error' }) =>
  children ? <div className={`alert alert-${type}`} role="alert">{children}</div> : null;

export const StatusBadge = ({ status }) => (
  <span className={`badge badge-${String(status).toLowerCase()}`}>{status}</span>
);

export const EmptyState = ({ title, children }) => (
  <div className="empty"><h3>{title}</h3>{children}</div>
);

export function Field({ label, error, children, required }) {
  return (
    <div className="field">
      <label>
        <span>{label}{required && <em aria-hidden="true"> *</em>}</span>
        {children}
      </label>
      {error && <small className="field-error" role="alert">{error}</small>}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
