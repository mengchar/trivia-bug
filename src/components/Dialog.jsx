import { useEffect, useRef } from 'react';
import Scribble from './Scribble.jsx';

// In-page confirm dialog (native confirm() looks foreign and is blocked in some embeds).
export default function Dialog({ title, children, confirmLabel = 'Yes', cancelLabel = 'Cancel', onConfirm, onCancel }) {
  const cancelRef = useRef(null);
  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = e => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="scrim" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title">
        <h3 id="dlg-title">{title}</h3>
        <p>{children}</p>
        <div className="row">
          <button ref={cancelRef} className="btn" onClick={onCancel}>{cancelLabel}</button>
          <button className="btn primary" onClick={onConfirm}><Scribble />{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
