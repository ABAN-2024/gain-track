import { describe, expect, it } from 'vitest';
import {
  computeChartDomain,
  computeDashboardMetrics,
  filterLogsForChart,
  formatSignedKg,
} from './calculations.js';

describe('calculation utilities', () => {
  it('handles zero weight logs cleanly', () => {
    const metrics = computeDashboardMetrics(
      { starting_weight_kg: 60, target_weight_kg: 68, goal_type: 'gain' },
      []
    );
    expect(metrics.currentWeight).toBeNull();
    expect(metrics.netChange).toBeNull();
    expect(metrics.progress.applicable).toBe(false);
  });

  it('computes gain progress percentage accurately and clamps negative fluctuations to 0%', () => {
    const profile = { starting_weight_kg: 60, target_weight_kg: 70, goal_type: 'gain' };

    const halfway = computeDashboardMetrics(profile, [
      { recorded_at: '2026-11-01', weight_kg: 60 },
      { recorded_at: '2026-11-15', weight_kg: 65 },
    ]);
    expect(halfway.currentWeight).toBe(65);
    expect(halfway.netChange).toBe(5);
    expect(halfway.remainingToTarget).toBe(5);
    expect(halfway.progress.percent).toBe(50);

    const dipped = computeDashboardMetrics(profile, [
      { recorded_at: '2026-11-15', weight_kg: 59 },
    ]);
    expect(dipped.progress.percent).toBe(0);
  });

  it('computes lose progress percentage accurately', () => {
    const profile = { starting_weight_kg: 80, target_weight_kg: 70, goal_type: 'lose' };
    const metrics = computeDashboardMetrics(profile, [
      { recorded_at: '2026-11-20', weight_kg: 74 },
    ]);
    expect(metrics.netChange).toBe(-6);
    expect(metrics.remainingToTarget).toBe(4);
    expect(metrics.progress.percent).toBe(60);
  });

  it('avoids divide-by-zero for maintain goal', () => {
    const profile = { starting_weight_kg: 70, target_weight_kg: 70, goal_type: 'maintain' };
    const metrics = computeDashboardMetrics(profile, [
      { recorded_at: '2026-11-20', weight_kg: 70.3 },
    ]);
    expect(metrics.progress.applicable).toBe(false);
    expect(metrics.progress.reached).toBe(true);
  });

  it('filters and sorts chart logs ascending', () => {
    const ref = new Date(2026, 10, 29);
    const logs = [
      { recorded_at: '2026-11-29', weight_kg: 66 },
      { recorded_at: '2026-10-01', weight_kg: 63 },
      { recorded_at: '2026-11-25', weight_kg: 65 },
    ];

    const sevenDay = filterLogsForChart(logs, '7d', ref);
    expect(sevenDay.map((l) => l.recorded_at)).toEqual(['2026-11-25', '2026-11-29']);

    const all = filterLogsForChart(logs, 'all', ref);
    expect(all.map((l) => l.recorded_at)).toEqual([
      '2026-10-01',
      '2026-11-25',
      '2026-11-29',
    ]);
  });

  it('computes padded chart domain and signed kg strings', () => {
    expect(computeChartDomain([{ weight_kg: 64.2 }, { weight_kg: 65.8 }], 68)).toEqual([62, 70]);
    expect(formatSignedKg(1.5)).toBe('+1.5 kg');
    expect(formatSignedKg(-0.8)).toBe('-0.8 kg');
    expect(formatSignedKg(0)).toBe('0.0 kg');
  });
});
