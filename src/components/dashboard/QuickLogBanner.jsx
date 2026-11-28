import { PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button.jsx';

export function QuickLogBanner({ hasLogs }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">Your progress</h1>
        <p className="text-sm text-slate-600">
          {hasLogs
            ? 'Keep your trend up to date with a quick daily weigh-in.'
            : 'Record your first weight entry to start tracking your trend.'}
        </p>
      </div>
      <Link to="/log" className="shrink-0">
        <Button className="w-full sm:w-auto">
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          Log weight
        </Button>
      </Link>
    </div>
  );
}
