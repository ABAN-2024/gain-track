import { describe, expect, it } from 'vitest';
import { validateProfileForm, validateWeightForm } from './validation.js';

describe('validation utilities', () => {
  it('validates consistent gain profile', () => {
    const res = validateProfileForm({
      height_cm: '175',
      starting_weight_kg: '60',
      target_weight_kg: '68',
      goal_type: 'gain',
    });
    expect(res.valid).toBe(true);
    expect(res.values.target_weight_kg).toBe(68);
  });

  it('rejects gain goal when target <= starting weight', () => {
    const res = validateProfileForm({
      height_cm: '175',
      starting_weight_kg: '70',
      target_weight_kg: '65',
      goal_type: 'gain',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.target_weight_kg).toBeTruthy();
  });

  it('rejects lose goal when target >= starting weight', () => {
    const res = validateProfileForm({
      height_cm: '175',
      starting_weight_kg: '70',
      target_weight_kg: '72',
      goal_type: 'lose',
    });
    expect(res.valid).toBe(false);
    expect(res.errors.target_weight_kg).toBeTruthy();
  });

  it('rejects future weight log dates', () => {
    const res = validateWeightForm(
      { weight_kg: '70.5', recorded_at: '2026-12-01', notes: 'Morning' },
      '2026-11-29'
    );
    expect(res.valid).toBe(false);
    expect(res.errors.recorded_at).toBeTruthy();
  });

  it('accepts valid weight log and normalizes empty notes to null', () => {
    const res = validateWeightForm(
      { weight_kg: '70.25', recorded_at: '2026-11-29', notes: '   ' },
      '2026-11-29'
    );
    expect(res.valid).toBe(true);
    expect(res.values).toEqual({
      weight_kg: 70.25,
      recorded_at: '2026-11-29',
      notes: null,
    });
  });
});
