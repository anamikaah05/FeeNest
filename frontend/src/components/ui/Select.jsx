import { forwardRef } from 'react'
import clsx from 'clsx'

// ─────────────────────────────────────────────────────────────
// Select — labelled select dropdown with error state.
// Compatible with react-hook-form via forwardRef.
// ─────────────────────────────────────────────────────────────

/**
 * @param {object} props
 * @param {string} [props.label]           Label text shown above the select
 * @param {string} [props.error]           Error message
 * @param {{ value: string, label: string }[]} props.options  Dropdown options
 * @param {string} [props.placeholder]     Placeholder option text (disabled)
 * @param {boolean} [props.required]       Adds asterisk to label
 * @param {string} [props.className]       Extra classes on the wrapper div
 * @param {React.SelectHTMLAttributes} props.*  All native select props
 */
const Select = forwardRef(function Select(
  { label, error, options = [], placeholder, required = false, className = '', id, ...rest },
  ref
) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}

      <select
        id={selectId}
        ref={ref}
        className={clsx(
          'block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-0',
          'bg-white',
          error
            ? 'border-red-400 bg-red-50 focus:border-red-400 focus:ring-red-400'
            : 'border-gray-300 focus:border-primary-500'
        )}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
})

export default Select
