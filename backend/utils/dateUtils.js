/**
 * Parses a YYYY-MM-DD calendar date string into UTC midnight milliseconds
 * so calendar-day differences never suffer from local timezone/DST shifts.
 */
export function parseCalendarDateUTC(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return ms;
}

/**
 * Returns integer days: (dateA - dateB).
 * Positive when dateA is AFTER dateB.
 */
export function diffCalendarDays(dateA, dateB) {
  const msA = parseCalendarDateUTC(dateA);
  const msB = parseCalendarDateUTC(dateB);
  if (msA === null || msB === null) return null;
  return Math.round((msA - msB) / 86400000);
}

export function formatINRServer(rupees) {
  if (typeof rupees !== 'number' || !Number.isFinite(rupees)) return '₹0';
  const rounded = Math.round(rupees);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₹${Math.abs(rounded).toLocaleString('en-IN')}`;
}
