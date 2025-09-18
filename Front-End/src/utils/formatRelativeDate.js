// src/utils/date.js

/**
 * formatRelativeDate(date[, opts])
 *
 * @param {string|number|Date} date - input date (ISO string, timestamp, or Date)
 * @param {object} [opts]
 * @param {string} [opts.locale] - BCP-47 locale (default: browser locale)
 * @param {number} [opts.maxDaysAbsolute=30] - after this many days, return absolute date
 * @param {boolean} [opts.short=false] - use short units ("2d ago" vs "2 days ago")
 * @param {Date|number} [opts.now] - override "now" (useful for tests)
 * @returns {string} human-friendly relative time (e.g. "3h ago", "Yesterday", "Mar 5, 2025")
 */
export function formatRelativeDate(inputDate, opts = {}) {
  const {
    locale = typeof navigator !== 'undefined' ? navigator.language : 'en-US',
    maxDaysAbsolute = 30,
    short = false,
    now = Date.now(),
  } = opts;

  if (!inputDate) return '';

  const date = inputDate instanceof Date ? inputDate : new Date(inputDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = date.getTime() - (now instanceof Date ? now.getTime() : Number(now));
  const diffSeconds = Math.round(diffMs / 1000);

  const rtfSupported = typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function';
  const rtf = rtfSupported ? new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }) : null;

  const abs = Math.abs(diffSeconds);

  // thresholds (seconds)
  const MINUTE = 60;
  const HOUR = 60 * MINUTE; // 3600
  const DAY = 24 * HOUR; // 86400
  const WEEK = 7 * DAY; // 604800
  const MONTH = 30 * DAY; // ~30 days
  const YEAR = 365 * DAY;

  // Helper: prefer "just now" for very small diffs
  if (abs < 5) {
    return 'just now';
  }

  // seconds
  if (abs < MINUTE) {
    const v = Math.round(diffSeconds);
    if (rtf) return rtf.format(v, 'second');
    return short ? `${v}s ${v < 0 ? 'ago' : 'from now'}` : `${Math.abs(v)} second${Math.abs(v) !== 1 ? 's' : ''} ${v < 0 ? 'ago' : 'from now'}`;
  }

  // minutes
  if (abs < HOUR) {
    const v = Math.round(diffSeconds / MINUTE);
    if (rtf) return rtf.format(v, 'minute');
    return short ? `${v}m ${v < 0 ? 'ago' : 'from now'}` : `${Math.abs(v)} minute${Math.abs(v) !== 1 ? 's' : ''} ${v < 0 ? 'ago' : 'from now'}`;
  }

  // hours
  if (abs < DAY) {
    const v = Math.round(diffSeconds / HOUR);
    if (rtf) return rtf.format(v, 'hour');
    return short ? `${v}h ${v < 0 ? 'ago' : 'from now'}` : `${Math.abs(v)} hour${Math.abs(v) !== 1 ? 's' : ''} ${v < 0 ? 'ago' : 'from now'}`;
  }

  const days = Math.round(diffSeconds / DAY);

  // Yesterday / tomorrow friendly labels (using Intl with numeric: 'auto' returns those)
  if (Math.abs(days) === 1) {
    if (rtf) return rtf.format(days, 'day');
    return days === -1 ? 'tomorrow' : 'yesterday';
  }

  // weeks
  if (Math.abs(days) < 7) {
    if (rtf) return rtf.format(days, 'day');
    return short ? `${Math.abs(days)}d ago` : `${Math.abs(days)} days ago`;
  }

  if (Math.abs(days) < 30) {
    const weeks = Math.round(days / 7);
    if (rtf) return rtf.format(weeks, 'week');
    return short ? `${Math.abs(weeks)}w ago` : `${Math.abs(weeks)} week${Math.abs(weeks) !== 1 ? 's' : ''} ago`;
  }

  // if older than maxDaysAbsolute -> format absolute date
  if (Math.abs(days) >= maxDaysAbsolute) {
    // use Intl.DateTimeFormat for absolute formatting
    try {
      const dtf = new Intl.DateTimeFormat(locale, { month: 'short', day: 'numeric', year: 'numeric' });
      return dtf.format(date);
    } catch (e) {
      // fallback simple format
      return date.toLocaleDateString();
    }
  }

  // months
  if (Math.abs(days) < YEAR / DAY) {
    const months = Math.round(days / 30);
    if (rtf) return rtf.format(months, 'month');
    return short ? `${Math.abs(months)}mo ago` : `${Math.abs(months)} month${Math.abs(months) !== 1 ? 's' : ''} ago`;
  }

  // years
  const years = Math.round(days / 365);
  if (rtf) return rtf.format(years, 'year');
  return short ? `${Math.abs(years)}y ago` : `${Math.abs(years)} year${Math.abs(years) !== 1 ? 's' : ''} ago`;
}

export default formatRelativeDate;
