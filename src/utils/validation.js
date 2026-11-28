import { getTodayLocalISO, parseLocalDate } from './date.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const GOAL_TYPES = ['gain', 'lose', 'maintain'];

/**
 * Validates sign-in / sign-up inputs.
 */
export function validateAuthForm({ email, password }) {
  const errors = {};
  const trimmedEmail = (email || '').trim();

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_RE.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      email: trimmedEmail,
      password,
    },
  };
}

/**
 * Validates onboarding and settings profile inputs.
 */
export function validateProfileForm({
  height_cm,
  starting_weight_kg,
  target_weight_kg,
  goal_type,
}) {
  const errors = {};

  const height = Number(height_cm);
  const startWeight = Number(starting_weight_kg);
  const targetWeight = Number(target_weight_kg);

  if (height_cm === '' || height_cm === null || height_cm === undefined || !Number.isFinite(height)) {
    errors.height_cm = 'Height is required.';
  } else if (height < 50 || height > 300) {
    errors.height_cm = 'Height must be between 50 cm and 300 cm.';
  }

  if (
    starting_weight_kg === '' ||
    starting_weight_kg === null ||
    starting_weight_kg === undefined ||
    !Number.isFinite(startWeight)
  ) {
    errors.starting_weight_kg = 'Starting weight is required.';
  } else if (startWeight < 20 || startWeight > 500) {
    errors.starting_weight_kg = 'Starting weight must be between 20 kg and 500 kg.';
  }

  if (
    target_weight_kg === '' ||
    target_weight_kg === null ||
    target_weight_kg === undefined ||
    !Number.isFinite(targetWeight)
  ) {
    errors.target_weight_kg = 'Target weight is required.';
  } else if (targetWeight < 20 || targetWeight > 500) {
    errors.target_weight_kg = 'Target weight must be between 20 kg and 500 kg.';
  }

  if (!GOAL_TYPES.includes(goal_type)) {
    errors.goal_type = 'Please select a goal direction.';
  }

  if (!errors.starting_weight_kg && !errors.target_weight_kg && !errors.goal_type) {
    if (goal_type === 'gain' && targetWeight <= startWeight) {
      errors.target_weight_kg = 'For a weight-gain goal, target weight should be higher than starting weight.';
    } else if (goal_type === 'lose' && targetWeight >= startWeight) {
      errors.target_weight_kg = 'For a weight-loss goal, target weight should be lower than starting weight.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      height_cm: Number(height.toFixed(1)),
      starting_weight_kg: Number(startWeight.toFixed(2)),
      target_weight_kg: Number(targetWeight.toFixed(2)),
      goal_type,
    },
  };
}

/**
 * Validates create/edit weight entry inputs.
 */
export function validateWeightForm({ weight_kg, recorded_at, notes }, todayISO = getTodayLocalISO()) {
  const errors = {};
  const weight = Number(weight_kg);

  if (weight_kg === '' || weight_kg === null || weight_kg === undefined || !Number.isFinite(weight)) {
    errors.weight_kg = 'Weight is required.';
  } else if (weight < 20 || weight > 500) {
    errors.weight_kg = 'Weight must be between 20 kg and 500 kg.';
  }

  if (!recorded_at || !parseLocalDate(recorded_at)) {
    errors.recorded_at = 'Please choose a valid date.';
  } else if (recorded_at > todayISO) {
    errors.recorded_at = 'Measurement date cannot be in the future.';
  }

  const trimmedNotes = (notes || '').trim();
  if (trimmedNotes.length > 500) {
    errors.notes = 'Notes must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    values: {
      weight_kg: Number(weight.toFixed(2)),
      recorded_at,
      notes: trimmedNotes.length > 0 ? trimmedNotes : null,
    },
  };
}
