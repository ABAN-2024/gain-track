import { useState } from 'react';
import { formatFullDate, getTodayLocalISO } from '../../utils/date.js';
import { validateWeightForm } from '../../utils/validation.js';
import { Alert } from '../common/Alert.jsx';
import { Button } from '../common/Button.jsx';
import { Input } from '../common/Input.jsx';

export function WeightForm({
  initialValues = null,
  submitLabel = 'Save entry',
  onSubmit,
  onOverwriteDuplicate,
  onCancel,
}) {
  const todayISO = getTodayLocalISO();
  const [weightKg, setWeightKg] = useState(
    initialValues?.weight_kg !== undefined ? String(initialValues.weight_kg) : ''
  );
  const [recordedAt, setRecordedAt] = useState(initialValues?.recorded_at || todayISO);
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [duplicateConflict, setDuplicateConflict] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setDuplicateConflict(null);

    const validation = validateWeightForm(
      { weight_kg: weightKg, recorded_at: recordedAt, notes },
      todayISO
    );

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const result = await onSubmit(validation.values);
      if (result?.conflict) {
        setDuplicateConflict(validation.values);
      }
    } catch (err) {
      setServerError(err.message || 'Unable to save weight entry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmOverwrite = async () => {
    if (!duplicateConflict || !onOverwriteDuplicate) return;
    setSubmitting(true);
    setServerError('');
    try {
      await onOverwriteDuplicate(duplicateConflict);
      setDuplicateConflict(null);
    } catch (err) {
      setServerError(err.message || 'Unable to update existing entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
      {serverError && (
        <Alert variant="error" title="Could not save entry">
          {serverError}
        </Alert>
      )}

      {duplicateConflict && (
        <Alert variant="info" title="Entry already exists for this date">
          <p>
            You already logged a weight for{' '}
            <span className="font-medium">{formatFullDate(duplicateConflict.recorded_at)}</span>.
            Would you like to update that entry to{' '}
            <span className="font-medium">{duplicateConflict.weight_kg.toFixed(1)} kg</span>?
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={handleConfirmOverwrite}
              disabled={submitting}
            >
              {submitting ? 'Updating...' : 'Update existing entry'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDuplicateConflict(null)}
              disabled={submitting}
            >
              Change date
            </Button>
          </div>
        </Alert>
      )}

      <Input
        id="weight_kg"
        label="Weight (kg)"
        type="number"
        inputMode="decimal"
        step="0.1"
        min="20"
        max="500"
        placeholder="e.g. 68.5"
        value={weightKg}
        onChange={(e) => setWeightKg(e.target.value)}
        error={errors.weight_kg}
        required
      />

      <Input
        id="recorded_at"
        label="Measurement date"
        type="date"
        max={todayISO}
        value={recordedAt}
        onChange={(e) => {
          setRecordedAt(e.target.value);
          setDuplicateConflict(null);
        }}
        error={errors.recorded_at}
        required
      />

      <div>
        <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-700">
          Note <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={3}
          maxLength={500}
          placeholder="e.g. Morning weigh-in before breakfast"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        {errors.notes && <p className="mt-1 text-xs text-rose-600">{errors.notes}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
