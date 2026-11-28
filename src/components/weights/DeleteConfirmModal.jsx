import { useEffect } from 'react';
import { formatFullDate } from '../../utils/date.js';
import { Button } from '../common/Button.jsx';

export function DeleteConfirmModal({ entry, deleting, onConfirm, onCancel }) {
  useEffect(() => {
    if (!entry) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [entry, deleting, onCancel]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-5 shadow-xl">
        <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900">
          Delete weight entry?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          This will permanently remove your{' '}
          <span className="font-medium text-slate-900">
            {Number(entry.weight_kg).toFixed(1)} kg
          </span>{' '}
          entry from{' '}
          <span className="font-medium text-slate-900">
            {formatFullDate(entry.recorded_at)}
          </span>
          .
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </div>
  );
}
