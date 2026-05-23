/**
 * Date helpers - display dd/mm/yyyy and dd/mm/yyyy HH:mm, store YYYY-MM-DD
 */

const DISPLAY_PATTERN = /^\d{2}\/\d{2}\/\d{4}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * @param {number} n
 * @returns {string}
 */
function pad2(n) {
  return String(n).padStart(2, '0');
}

/**
 * Parse Date, ISO date string, or dd/mm/yyyy string
 * @param {Date|string|number|null|undefined} value
 * @returns {Date|null}
 */
function parseDate(value) {
  if (value == null || value === '') return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'string') {
    if (ISO_DATE_PATTERN.test(value)) {
      const [y, m, d] = value.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    if (DISPLAY_PATTERN.test(value)) {
      const [d, m, y] = value.split('/').map(Number);
      return new Date(y, m - 1, d);
    }
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

/**
 * Format as dd/mm/yyyy for UI and messages
 * @param {Date|string|number|null|undefined} value
 * @returns {string}
 */
function formatDDMMYYYY(value) {
  const d = parseDate(value);
  if (!d) return '';
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/**
 * Format as dd/mm/yyyy HH:mm (local time)
 * @param {Date|string|number|null|undefined} value
 * @returns {string}
 */
function formatDDMMYYYYHHmm(value) {
  const d = parseDate(value);
  if (!d) return '';
  return `${formatDDMMYYYY(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Format as YYYY-MM-DD for DB and input[type=date]
 * @param {Date|string|number|null|undefined} [value]
 * @returns {string}
 */
function toIsoDate(value = new Date()) {
  const d = parseDate(value);
  if (!d) return '';
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/**
 * Today in local timezone as YYYY-MM-DD
 * @returns {string}
 */
function getTodayIso() {
  return toIsoDate(new Date());
}

/**
 * Validate YYYY-MM-DD calendar date (local)
 * @param {string} date
 * @returns {boolean}
 */
function isValidIsoDate(date) {
  if (!date || typeof date !== 'string' || !ISO_DATE_PATTERN.test(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y
    && parsed.getMonth() === m - 1
    && parsed.getDate() === d
  );
}

/**
 * Reject future dates relative to today (local)
 * @param {string} date - YYYY-MM-DD
 * @returns {boolean}
 */
function isDateNotInFuture(date) {
  return isValidIsoDate(date) && date <= getTodayIso();
}

/**
 * Resolve date from query/body; fallback to today
 * @param {string|undefined} raw
 * @returns {string} YYYY-MM-DD
 */
function resolveIsoDate(raw) {
  if (raw && isDateNotInFuture(raw)) return raw;
  return getTodayIso();
}

module.exports = {
  formatDDMMYYYY,
  formatDDMMYYYYHHmm,
  toIsoDate,
  getTodayIso,
  isValidIsoDate,
  isDateNotInFuture,
  resolveIsoDate,
  parseDate,
};
