/**
 * formatters.js
 * Small, pure formatting helpers shared across dashboard components.
 */

/**
 * Format a number with thousands separators (e.g. 1024 -> "1,024").
 */
export function formatCount(value) {
  if (value === null || value === undefined) return '0';
  return Number(value).toLocaleString('en-US');
}

/**
 * Format a confidence score (0-1) as a percentage string (e.g. 0.874 -> "87.4%").
 */
export function formatConfidence(value) {
  if (value === null || value === undefined) return '—';
  return `${(Number(value) * 100).toFixed(1)}%`;
}

/**
 * Format a Date object as HH:MM (24-hour), used for chart x-axis labels.
 */
export function formatHourLabel(date) {
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}