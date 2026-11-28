import { Pencil, Trash2 } from 'lucide-react';
import { formatFullDate } from '../../utils/date.js';

export function WeightHistoryList({ logs, onEdit, onDelete }) {
  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {logs.map((entry) => (
        <li
          key={entry.id}
          className="flex items-start justify-between gap-4 px-4 py-3.5 sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <span className="text-base font-semibold text-slate-900">
                {Number(entry.weight_kg).toFixed(1)} kg
              </span>
              <span className="text-xs font-medium text-slate-500">
                {formatFullDate(entry.recorded_at)}
              </span>
            </div>
            {entry.notes && (
              <p className="mt-1 break-words text-sm text-slate-600">{entry.notes}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(entry)}
              aria-label={`Edit weight entry from ${formatFullDate(entry.recorded_at)}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(entry)}
              aria-label={`Delete weight entry from ${formatFullDate(entry.recorded_at)}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
