/**
 * PRASHIKSHAN — Centralized Internationalization Formatting Helpers
 * Uses standard ECMAScript Internationalization APIs (Intl) for:
 * - Currency (INR with Indian digit grouping Lakhs / Crores)
 * - Numbers and percentages
 * - Dates and times
 * - Relative time (e.g., "2 hours ago", "in 3 days")
 * - Plural rules
 */

import { getLanguageConfig } from '../config/languages';

/**
 * Formats a currency amount (defaults to INR with Indian digit grouping: 1,50,000)
 * @param {number} amount
 * @param {string} langCode - Language code (e.g. 'en', 'hi', 'bn')
 * @param {string} currency - Currency ISO code (defaults to 'INR')
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, langCode = 'en', currency = 'INR') {
  const num = typeof amount === 'number' ? amount : Number(amount) || 0;
  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
      currencyDisplay: 'narrowSymbol',
    }).format(num);
  } catch (err) {
    // Fallback if locale or currency code is unsupported
    return `₹${num.toLocaleString('en-IN')}`;
  }
}

/**
 * Formats an arbitrary number according to the active locale
 * @param {number} value
 * @param {string} langCode
 * @param {Intl.NumberFormatOptions} options
 * @returns {string}
 */
export function formatNumber(value, langCode = 'en', options = {}) {
  const num = typeof value === 'number' ? value : Number(value) || 0;
  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';

  try {
    return new Intl.NumberFormat(locale, options).format(num);
  } catch {
    return num.toLocaleString();
  }
}

/**
 * Formats a percentage (e.g. 0.85 -> 85%)
 * @param {number} ratio - between 0 and 1 (or 0 and 100 if rawPercentage is true)
 * @param {string} langCode
 * @param {boolean} rawPercentage
 * @returns {string}
 */
export function formatPercent(ratio, langCode = 'en', rawPercentage = false) {
  const val = rawPercentage ? (Number(ratio) || 0) / 100 : Number(ratio) || 0;
  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';

  try {
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      maximumFractionDigits: 1,
    }).format(val);
  } catch {
    return `${Math.round(val * 100)}%`;
  }
}

/**
 * Formats a date into a localized string
 * @param {Date|string|number} date
 * @param {string} langCode
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {string}
 */
export function formatDate(date, langCode = 'en', options = {}) {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  };

  try {
    return new Intl.DateTimeFormat(locale, { ...defaultOptions, ...options }).format(d);
  } catch {
    return d.toDateString();
  }
}

/**
 * Formats a date with time included
 * @param {Date|string|number} date
 * @param {string} langCode
 * @returns {string}
 */
export function formatDateTime(date, langCode = 'en') {
  return formatDate(date, langCode, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Formats relative time (e.g., "5 minutes ago", "in 2 days")
 * @param {Date|string|number} date
 * @param {string} langCode
 * @returns {string}
 */
export function formatRelativeTime(date, langCode = 'en') {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';

  const now = Date.now();
  const elapsedMs = d.getTime() - now;
  const elapsedSec = Math.round(elapsedMs / 1000);

  const units = [
    { unit: 'year', seconds: 31536000 },
    { unit: 'month', seconds: 2592000 },
    { unit: 'week', seconds: 604800 },
    { unit: 'day', seconds: 86400 },
    { unit: 'hour', seconds: 3600 },
    { unit: 'minute', seconds: 60 },
    { unit: 'second', seconds: 1 },
  ];

  try {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    for (const { unit, seconds } of units) {
      if (Math.abs(elapsedSec) >= seconds || unit === 'second') {
        const count = Math.round(elapsedSec / seconds);
        return rtf.format(count, unit);
      }
    }
  } catch {
    return d.toLocaleDateString();
  }

  return '';
}

/**
 * Returns plural category for a count ('zero' | 'one' | 'two' | 'few' | 'many' | 'other')
 * @param {number} count
 * @param {string} langCode
 * @returns {string}
 */
export function getPluralCategory(count, langCode = 'en') {
  const config = getLanguageConfig(langCode);
  const locale = config.locale || 'en-IN';
  try {
    const pr = new Intl.PluralRules(locale);
    return pr.select(count);
  } catch {
    return count === 1 ? 'one' : 'other';
  }
}
