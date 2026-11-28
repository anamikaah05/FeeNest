import { format, parseISO, isValid } from 'date-fns'

// ─────────────────────────────────────────────────────────────
// General-purpose helper utilities used across the app.
// ─────────────────────────────────────────────────────────────

/**
 * Format an ISO date string to a human-readable date.
 * @param {string|Date} date  ISO string or Date object
 * @param {string} [pattern='dd MMM yyyy']  date-fns format string
 * @returns {string}
 */
export function formatDate(date, pattern = 'dd MMM yyyy') {
  if (!date) return '—'
  const parsed = typeof date === 'string' ? parseISO(date) : date
  return isValid(parsed) ? format(parsed, pattern) : '—'
}

/**
 * Format an ISO date string to date + time.
 * @param {string|Date} date
 * @returns {string}
 */
export function formatDateTime(date) {
  return formatDate(date, 'dd MMM yyyy, hh:mm a')
}

/**
 * Format a number as Indian Rupee currency.
 * @param {number} amount
 * @param {string} [currency='INR']
 * @returns {string}  e.g. "₹1,23,456.00"
 */
export function formatCurrency(amount, currency = 'INR') {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

/**
 * Truncate a string to a maximum length, appending "…" if needed.
 * @param {string} str
 * @param {number} [max=50]
 * @returns {string}
 */
export function truncate(str, max = 50) {
  if (!str) return ''
  return str.length > max ? `${str.slice(0, max)}…` : str
}

/**
 * Convert a snake_case or kebab-case string to Title Case.
 * @param {string} str  e.g. "org_admin"
 * @returns {string}    e.g. "Org Admin"
 */
export function toTitleCase(str) {
  if (!str) return ''
  return str
    .replace(/[_-]/g, ' ')
    .replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
}

/**
 * Build query-string parameters from an object, skipping empty values.
 * @param {Record<string, any>} params
 * @returns {string}  e.g. "?page=1&search=foo"
 */
export function buildQueryString(params) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      qs.append(key, value)
    }
  })
  const str = qs.toString()
  return str ? `?${str}` : ''
}

/**
 * Extract a user-friendly error message from an Axios error.
 * @param {import('axios').AxiosError} error
 * @param {string} [fallback='Something went wrong.']
 * @returns {string}
 */
export function getErrorMessage(error, fallback = 'Something went wrong.') {
  if (!error) return fallback
  // Django REST Framework usually returns { detail: "..." } or { field: ["..."] }
  const data = error.response?.data
  if (!data) return error.message || fallback
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  // Flatten field-level errors
  const fieldErrors = Object.values(data).flat()
  if (fieldErrors.length) return fieldErrors.join(' ')
  return fallback
}

/**
 * Generate initials from a full name (up to 2 chars).
 * @param {string} name
 * @returns {string}  e.g. "John Doe" → "JD"
 */
export function getInitials(name) {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  return parts
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('')
}
