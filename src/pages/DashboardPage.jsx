import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { QuickLogBanner } from '../components/dashboard/QuickLogBanner.jsx';
import { SummaryCards } from '../components/dashboard/SummaryCards.jsx';
import { WeightChart } from '../components/dashboard/WeightChart.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useWeightLogs } from '../hooks/useWeightLogs.js';
import { computeDashboardMetrics } from '../utils/calculations.js';

export function DashboardPage() {
  const { profile } = useAuth();
  const { logs, loading, error, fetchLogs } = useWeightLogs();

  const metrics = useMemo(() => computeDashboardMetrics(profile, logs), [profile, logs]);

  if (loading) {
    return <LoadingSpinner label="Loading your progress..." />;
  }

  return (
    <div className="space-y-5">
      {error && (
        <Alert variant="error" title="Could not load weight entries">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{error}</span>
            <Button variant="secondary" onClick={fetchLogs}>
              Retry
            </Button>
          </div>
        </Alert>
      )}

      <QuickLogBanner hasLogs={logs.length > 0} />

      <SummaryCards metrics={metrics} goalType={profile?.goal_type} />

      <WeightChart logs={logs} targetWeight={profile?.target_weight_kg} />

      {logs.length > 0 && (
        <div className="flex justify-end">
          <Link
            to="/history"
            className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
          >
            View and edit all entries →
          </Link>
        </div>
      )}
    </div>
  );
}
