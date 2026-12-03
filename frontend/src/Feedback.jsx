import { createContext, useContext, useEffect, useRef, useState } from 'react';

const FeedbackContext = createContext();
export const useFeedback = () => useContext(FeedbackContext);

function ConfirmDialog({ action, onClose }) {
  const dialog = useRef(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function confirm() {
    setPending(true);
    try {
      await action.run();
    } finally {
      onClose();
    }
  }

  return (
    <dialog ref={dialog} className="confirm-dialog" aria-labelledby="confirm-title"
      aria-describedby="confirm-description" onCancel={event => {
        event.preventDefault();
        if (!pending) onClose();
      }}>
      <h2 id="confirm-title">{action.title}</h2>
      <p id="confirm-description">This cannot be undone.</p>
      <div className="btn-row">
        <button type="button" className="btn-secondary" onClick={onClose} disabled={pending}>Cancel</button>
        <button type="button" className="btn-primary" onClick={confirm} disabled={pending}>
          {pending ? 'Working…' : action.label}
        </button>
      </div>
    </dialog>
  );
}

export default function FeedbackProvider({ children }) {
  const [toast, setToast] = useState(null);
  const [action, setAction] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = message => setToast({ message });

  return (
    <FeedbackContext.Provider value={{ showToast, confirmAction: setAction }}>
      {children}
      <div className="toast-region" role="status">
        {toast && (
          <div className="toast">
            <span>{toast.message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
          </div>
        )}
      </div>
      {action && <ConfirmDialog action={action} onClose={() => setAction(null)} />}
    </FeedbackContext.Provider>
  );
}
