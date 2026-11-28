import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { computeChartDomain, filterLogsForChart } from '../../utils/calculations.js';
import { formatFullDate, formatShortDate } from '../../utils/date.js';
import { Button } from '../common/Button.jsx';

const TIME_RANGES = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: 'all', label: 'All' },
];

function ChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-medium text-slate-900">{formatFullDate(point.recorded_at)}</p>
      <p className="mt-0.5 text-sm font-semibold text-emerald-700">
        {Number(point.weight_kg).toFixed(1)} kg
      </p>
      {point.notes && <p className="mt-1 max-w-[180px] truncate text-slate-500">{point.notes}</p>}
    </div>
  );
}

export function WeightChart({ logs, targetWeight }) {
  const [range, setRange] = useState('30d');

  const chartData = useMemo(
    () =>
      filterLogsForChart(logs, range).map((entry) => ({
        ...entry,
        weight_kg: Number(entry.weight_kg),
        shortDate: formatShortDate(entry.recorded_at),
      })),
    [logs, range]
  );

  const yDomain = useMemo(
    () => computeChartDomain(chartData, targetWeight),
    [chartData, targetWeight]
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Weight trend</h2>
          <p className="text-xs text-slate-500">
            Daily fluctuations are normal — focus on the overall direction.
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1"
          role="group"
          aria-label="Chart time range"
        >
          {TIME_RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRange(item.id)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                range === item.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center">
          <p className="text-sm font-medium text-slate-700">
            {logs.length === 0
              ? 'No weight entries yet'
              : 'No weight entries in this time range'}
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            {logs.length === 0
              ? 'Log your first measurement to see your weight trend plotted here.'
              : 'Switch to All time to see older entries or log a new measurement today.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {logs.length > 0 && range !== 'all' && (
              <Button variant="secondary" onClick={() => setRange('all')}>
                View all time
              </Button>
            )}
            <Link to="/log">
              <Button>Log weight</Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={{ stroke: '#cbd5e1' }}
                />
                <YAxis
                  domain={yDomain}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  unit=" kg"
                  width={56}
                />
                <Tooltip content={<ChartTooltip />} />
                {Number.isFinite(Number(targetWeight)) && (
                  <ReferenceLine
                    y={Number(targetWeight)}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target (${Number(targetWeight).toFixed(1)} kg)`,
                      position: 'insideTopRight',
                      fill: '#475569',
                      fontSize: 11,
                    }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="weight_kg"
                  stroke="#059669"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#059669', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6, fill: '#047857' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {chartData.length === 1 && (
            <p className="mt-2 text-center text-xs text-slate-500">
              1 entry recorded in this period. Log another day to see your trend line.
            </p>
          )}
        </>
      )}
    </section>
  );
}
