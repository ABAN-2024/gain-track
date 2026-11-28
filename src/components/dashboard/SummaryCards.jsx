import { formatSignedKg } from '../../utils/calculations.js';
import { formatFullDate } from '../../utils/date.js';

function MetricCard({ label, value, sublabel }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold text-slate-900">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-slate-500">{sublabel}</p>}
    </div>
  );
}

export function SummaryCards({ metrics, goalType }) {
  if (!metrics) return null;

  const {
    currentWeight,
    latestDate,
    startingWeight,
    targetWeight,
    netChange,
    remainingToTarget,
    progress,
  } = metrics;

  const goalLabel =
    goalType === 'gain'
      ? 'Goal: Gain weight'
      : goalType === 'lose'
        ? 'Goal: Lose weight'
        : 'Goal: Maintain weight';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard
          label="Latest weight"
          value={currentWeight !== null ? `${currentWeight.toFixed(1)} kg` : '—'}
          sublabel={latestDate ? `As of ${formatFullDate(latestDate)}` : 'No entries yet'}
        />
        <MetricCard
          label="Starting"
          value={`${startingWeight.toFixed(1)} kg`}
          sublabel={goalLabel}
        />
        <MetricCard
          label="Target"
          value={`${targetWeight.toFixed(1)} kg`}
          sublabel={
            remainingToTarget !== null
              ? `${remainingToTarget.toFixed(1)} kg away`
              : 'Set baseline'
          }
        />
        <MetricCard
          label="Net change"
          value={formatSignedKg(netChange)}
          sublabel={currentWeight !== null ? 'Since starting weight' : 'Awaiting first log'}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-700">Goal progress</span>
          <span className="text-sm font-medium text-slate-700">{progress.statusLabel}</span>
        </div>

        {progress.applicable && (
          <div
            className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progress toward target weight"
          >
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
