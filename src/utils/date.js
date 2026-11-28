const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats a Date object as a local YYYY-MM-DD string.
 * @param {Date} date
 * @returns {string}
 */
export function toLocalISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date in the user's local timezone (YYYY-MM-DD).
 * @returns {string}
 */
export function getTodayLocalISO() {
  return toLocalISO(new Date());
}

/**
 * Parses a YYYY-MM-DD string into a local midnight Date without UTC shift.
 * @param {string} isoDate
 * @returns {Date|null}
 */
export function parseLocalDate(isoDate) {
  if (typeof isoDate !== 'string' || !ISO_DATE_RE.test(isoDate)) {
    return null;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/**
 * Formats YYYY-MM-DD as a compact label (e.g., "Nov 29").
 * @param {string} isoDate
 * @returns {string}
 */
export function formatShortDate(isoDate) {
  const date = parseLocalDate(isoDate);
  if (!date) return isoDate || '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats YYYY-MM-DD as a readable full date (e.g., "Nov 29, 2026").
 * @param {string} isoDate
 * @returns {string}
 */
export function formatFullDate(isoDate) {
  const date = parseLocalDate(isoDate);
  if (!date) return isoDate || '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Computes a local YYYY-MM-DD cutoff date by subtracting `daysBack` days.
 * For a 7-day inclusive window (today + prior 6 days), pass daysBack = 6.
 * @param {number} daysBack
 * @param {Date} [referenceDate]
 * @returns {string}
 */
export function getCutoffDateISO(daysBack, referenceDate = new Date()) {
  const date = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  date.setDate(date.getDate() - daysBack);
  return toLocalISO(date);
}
