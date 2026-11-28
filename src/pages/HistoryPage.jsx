import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { DeleteConfirmModal } from '../components/weights/DeleteConfirmModal.jsx';
import { WeightForm } from '../components/weights/WeightForm.jsx';
import { WeightHistoryList } from '../components/weights/WeightHistoryList.jsx';
import { useWeightLogs } from '../hooks/useWeightLogs.js';
import { sortLogsDesc } from '../utils/calculations.js';

export function HistoryPage() {
  const { logs, loading, error, fetchLogs, updateLog, upsertLogByDate, deleteLog } =
    useWeightLogs();
  const [editingEntry, setEditingEntry] = useState(null);
  const [deletingEntry, setDeletingEntry] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');

  const sortedLogs = sortLogsDesc(logs);

  const handleUpdate = async (values) => {
    setActionError('');
    const result = await updateLog(editingEntry.id, values);
    if (result?.conflict) {
      return result;
    }
    setEditingEntry(null);
    setFeedback('Entry updated.');
    return result;
  };

  const handleOverwriteDuplicate = async (values) => {
    await upsertLogByDate(values);
    if (editingEntry && editingEntry.recorded_at !== values.recorded_at) {
      await deleteLog(editingEntry.id);
    }
    setEditingEntry(null);
    setFeedback('Entry updated.');
  };

  const handleConfirmDelete = async () => {
    if (!deletingEntry) return;
    setDeleting(true);
    setActionError('');
    try {
      await deleteLog(deletingEntry.id);
      setDeletingEntry(null);
      setFeedback('Entry deleted.');
    } catch (err) {
      setActionError(err.message || 'Could not delete entry.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading weight history..." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Weight history</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Review, edit, or remove previous measurements.
          </p>
        </div>
        <Link to="/log">
          <Button>Log weight</Button>
        </Link>
      </div>

      {feedback && <Alert variant="success">{feedback}</Alert>}
      {(error || actionError) && (
        <Alert variant="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{actionError || error}</span>
            {error && (
              <Button variant="secondary" onClick={fetchLogs}>
                Retry
              </Button>
            )}
          </div>
        </Alert>
      )}

      {editingEntry && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-semibold text-slate-900">Edit measurement</h2>
          <WeightForm
            key={editingEntry.id}
            initialValues={editingEntry}
            submitLabel="Update entry"
            onSubmit={handleUpdate}
            onOverwriteDuplicate={handleOverwriteDuplicate}
            onCancel={() => setEditingEntry(null)}
          />
        </div>
      )}

      {sortedLogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">No weight entries recorded yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Your logged measurements will appear here in chronological order.
          </p>
          <div className="mt-4">
            <Link to="/log">
              <Button>Log your first weight</Button>
            </Link>
          </div>
        </div>
      ) : (
        <WeightHistoryList
          logs={sortedLogs}
          onEdit={(entry) => {
            setFeedback('');
            setEditingEntry(entry);
          }}
          onDelete={(entry) => {
            setFeedback('');
            setDeletingEntry(entry);
          }}
        />
      )}

      <DeleteConfirmModal
        entry={deletingEntry}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingEntry(null)}
      />
    </div>
  );
}
