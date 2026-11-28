import { useState } from 'react';
import { validateProfileForm } from '../../utils/validation.js';
import { Alert } from '../common/Alert.jsx';
import { Button } from '../common/Button.jsx';
import { Input } from '../common/Input.jsx';

const GOAL_OPTIONS = [
  { value: 'gain', label: 'Gain weight', description: 'Build weight toward a higher target' },
  { value: 'lose', label: 'Lose weight', description: 'Reduce weight toward a lower target' },
  { value: 'maintain', label: 'Maintain weight', description: 'Stay steady around your target' },
];

export function ProfileForm({ initialValues = null, submitLabel = 'Save profile', onSubmit }) {
  const [heightCm, setHeightCm] = useState(
    initialValues?.height_cm !== undefined ? String(initialValues.height_cm) : ''
  );
  const [startingWeightKg, setStartingWeightKg] = useState(
    initialValues?.starting_weight_kg !== undefined
      ? String(initialValues.starting_weight_kg)
      : ''
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    initialValues?.target_weight_kg !== undefined ? String(initialValues.target_weight_kg) : ''
  );
  const [goalType, setGoalType] = useState(initialValues?.goal_type || 'gain');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const validation = validateProfileForm({
      height_cm: heightCm,
      starting_weight_kg: startingWeightKg,
      target_weight_kg: targetWeightKg,
      goal_type: goalType,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit(validation.values);
    } catch (err) {
      setServerError(err.message || 'Unable to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {serverError && (
        <Alert variant="error" title="Could not save profile">
          {serverError}
        </Alert>
      )}

      <Input
        id="height_cm"
        label="Height (cm)"
        type="number"
        inputMode="decimal"
        step="0.5"
        min="50"
        max="300"
        placeholder="e.g. 175"
        value={heightCm}
        onChange={(e) => setHeightCm(e.target.value)}
        error={errors.height_cm}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="starting_weight_kg"
          label="Starting weight (kg)"
          type="number"
          inputMode="decimal"
          step="0.1"
          min="20"
          max="500"
          placeholder="e.g. 62.5"
          value={startingWeightKg}
          onChange={(e) => setStartingWeightKg(e.target.value)}
          error={errors.starting_weight_kg}
          required
        />

        <Input
          id="target_weight_kg"
          label="Target weight (kg)"
          type="number"
          inputMode="decimal"
          step="0.1"
          min="20"
          max="500"
          placeholder="e.g. 70.0"
          value={targetWeightKg}
          onChange={(e) => setTargetWeightKg(e.target.value)}
          error={errors.target_weight_kg}
          required
        />
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium text-slate-700">Goal direction</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {GOAL_OPTIONS.map((option) => {
            const selected = goalType === option.value;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer flex-col rounded-xl border p-3 transition-colors ${
                  selected
                    ? 'border-emerald-600 bg-emerald-50/70'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="goal_type"
                    value={option.value}
                    checked={selected}
                    onChange={() => setGoalType(option.value)}
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-600"
                  />
                  <span className="text-sm font-medium text-slate-900">{option.label}</span>
                </div>
                <span className="mt-1 pl-6 text-xs text-slate-500">{option.description}</span>
              </label>
            );
          })}
        </div>
        {errors.goal_type && <p className="mt-1 text-xs text-rose-600">{errors.goal_type}</p>}
      </fieldset>

      <div className="pt-2">
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
