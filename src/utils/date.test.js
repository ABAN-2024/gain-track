import { describe, expect, it } from 'vitest';
import {
  formatFullDate,
  formatShortDate,
  getCutoffDateISO,
  parseLocalDate,
  toLocalISO,
} from './date.js';

describe('date utilities', () => {
  it('parses YYYY-MM-DD as local calendar date without shifting', () => {
    const parsed = parseLocalDate('2026-11-29');
    expect(parsed).not.toBeNull();
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(10);
    expect(parsed.getDate()).toBe(29);
    expect(toLocalISO(parsed)).toBe('2026-11-29');
  });

  it('rejects invalid calendar dates', () => {
    expect(parseLocalDate('2026-02-30')).toBeNull();
    expect(parseLocalDate('not-a-date')).toBeNull();
  });

  it('formats short and full dates cleanly', () => {
    expect(formatShortDate('2026-11-29')).toBe('Nov 29');
    expect(formatFullDate('2026-11-29')).toBe('Nov 29, 2026');
  });

  it('computes local cutoff ISO dates accurately', () => {
    const ref = new Date(2026, 10, 29); // Nov 29, 2026
    expect(getCutoffDateISO(6, ref)).toBe('2026-11-23');
    expect(getCutoffDateISO(29, ref)).toBe('2026-10-31');
  });
});
