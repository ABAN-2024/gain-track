import { getCutoffDateISO } from './date.js';

function roundTo(value, decimals = 1) {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Returns a new array of logs sorted newest-first by recorded_at.
 */
export function sortLogsDesc(logs = []) {
  return [...logs].sort((a, b) => b.recorded_at.localeCompare(a.recorded_at));
}

/**
 * Returns a new array of logs sorted oldest-first by recorded_at.
 */
export function sortLogsAsc(logs = []) {
  return [...logs].sort((a, b) => a.recorded_at.localeCompare(b.recorded_at));
}

/**
 * Filters logs by '7d' | '30d' | 'all' and returns them sorted ascending for charting.
 */
export function filterLogsForChart(logs = [], range = '30d', referenceDate = new Date()) {
  const sorted = sortLogsAsc(logs);
  if (range === 'all') {
    return sorted;
  }

  const daysBack = range === '7d' ? 6 : 29;
  const cutoffISO = getCutoffDateISO(daysBack, referenceDate);
  return sorted.filter((entry) => entry.recorded_at >= cutoffISO);
}

/**
 * Computes dashboard summary metrics and direction-aware progress.
 */
export function computeDashboardMetrics(profile, logs = []) {
  if (!profile) {
    return null;
  }

  const startingWeight = Number(profile.starting_weight_kg);
  const targetWeight = Number(profile.target_weight_kg);
  const sortedDesc = sortLogsDesc(logs);

  if (sortedDesc.length === 0) {
    return {
      currentWeight: null,
      latestDate: null,
      startingWeight,
      targetWeight,
      netChange: null,
      remainingToTarget: null,
      progress: {
        applicable: false,
        percent: null,
        reached: false,
        statusLabel: 'Log your first weight to track progress',
      },
    };
  }

  const latest = sortedDesc[0];
  const currentWeight = Number(latest.weight_kg);
  const netChange = roundTo(currentWeight - startingWeight, 2);
  const remainingToTarget = roundTo(Math.abs(targetWeight - currentWeight), 2);

  let progress;

  if (profile.goal_type === 'maintain' || startingWeight === targetWeight) {
    progress = {
      applicable: false,
      percent: null,
      reached: remainingToTarget <= 0.5,
      statusLabel:
        remainingToTarget <= 0.5
          ? 'Within maintenance range'
          : `${remainingToTarget.toFixed(1)} kg from maintenance target`,
    };
  } else if (profile.goal_type === 'gain') {
    const totalDelta = targetWeight - startingWeight;
    if (totalDelta <= 0) {
      progress = {
        applicable: false,
        percent: null,
        reached: false,
        statusLabel: 'Update target weight in Settings to track gain progress',
      };
    } else {
      const raw = ((currentWeight - startingWeight) / totalDelta) * 100;
      const clamped = Math.max(0, Math.min(100, Math.round(raw)));
      const reached = currentWeight >= targetWeight;
      progress = {
        applicable: true,
        percent: clamped,
        reached,
        statusLabel: reached
          ? 'Target reached'
          : raw < 0
            ? '0% toward target — fluctuations are normal'
            : `${clamped}% toward target`,
      };
    }
  } else {
    // goal_type === 'lose'
    const totalDelta = startingWeight - targetWeight;
    if (totalDelta <= 0) {
      progress = {
        applicable: false,
        percent: null,
        reached: false,
        statusLabel: 'Update target weight in Settings to track loss progress',
      };
    } else {
      const raw = ((startingWeight - currentWeight) / totalDelta) * 100;
      const clamped = Math.max(0, Math.min(100, Math.round(raw)));
      const reached = currentWeight <= targetWeight;
      progress = {
        applicable: true,
        percent: clamped,
        reached,
        statusLabel: reached
          ? 'Target reached'
          : raw < 0
            ? '0% toward target — fluctuations are normal'
            : `${clamped}% toward target`,
      };
    }
  }

  return {
    currentWeight,
    latestDate: latest.recorded_at,
    startingWeight,
    targetWeight,
    netChange,
    remainingToTarget,
    progress,
  };
}

/**
 * Computes a padded Y-axis domain so small daily weight fluctuations remain legible.
 */
export function computeChartDomain(chartLogs = [], targetWeight = null) {
  const values = chartLogs.map((l) => Number(l.weight_kg)).filter(Number.isFinite);
  if (Number.isFinite(Number(targetWeight)) && Number(targetWeight) > 0) {
    values.push(Number(targetWeight));
  }
  if (values.length === 0) {
    return [0, 100];
  }
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  return [Math.max(0, Math.floor(minVal - 2)), Math.ceil(maxVal + 2)];
}

/**
 * Formats signed kilogram delta (e.g. "+1.5 kg", "-0.8 kg", "0.0 kg").
 */
export function formatSignedKg(value) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) {
    return '—';
  }
  const num = Number(value);
  const formatted = Math.abs(num).toFixed(1);
  if (num > 0) return `+${formatted} kg`;
  if (num < 0) return `-${formatted} kg`;
  return '0.0 kg';
}
