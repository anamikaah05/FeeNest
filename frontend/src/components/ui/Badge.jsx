import clsx from 'clsx'

// ─────────────────────────────────────────────────────────────
// Badge — coloured pill for status values.
// ─────────────────────────────────────────────────────────────

/** Map of status values → Tailwind colour classes */
const VARIANT_CLASSES = {
  active:    'bg-green-100 text-green-800',
  paid:      'bg-green-100 text-green-800',
  suspended: 'bg-red-100 text-red-800',
  overdue:   'bg-red-100 text-red-800',
  inactive:  'bg-gray-100 text-gray-700',
  pending:   'bg-yellow-100 text-yellow-800',
  due:       'bg-orange-100 text-orange-800',
  cancelled: 'bg-gray-100 text-gray-500',
  partial:   'bg-blue-100 text-blue-800',
}

/**
 * @param {object} props
 * @param {string} props.value  Status string; drives the colour automatically
 * @param {string} [props.label] Override displayed text (defaults to value)
 * @param {string} [props.className]
 */
export default function Badge({ value = '', label, className = '' }) {
  const normalised = value.toLowerCase()
  const colourClass = VARIANT_CLASSES[normalised] ?? 'bg-gray-100 text-gray-700'

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        colourClass,
        className
      )}
    >
      {label ?? value}
    </span>
  )
}
