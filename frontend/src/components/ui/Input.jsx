import { forwardRef } from 'react'
import clsx from 'clsx'

// ─────────────────────────────────────────────────────────────
// Input — labelled text input with error state.
// Uses forwardRef so it works seamlessly with react-hook-form.
// ─────────────────────────────────────────────────────────────

/**
 * @param {object} props
 * @param {string} [props.label]        Label text shown above the input
 * @param {string} [props.error]        Error message (shows red border + text)
 * @param {string} [props.className]    Extra classes on the wrapper div
 * @param {boolean} [props.required]    Adds an asterisk to the label
 * @param {string} [props.hint]         Optional hint text below the input
 * @param {React.InputHTMLAttributes} props.*  All native input props
 */
const Input = forwardRef(function Input(
  { label, error, className = '', required = false, hint, id, ...rest },
  ref
) {
  // Generate a stable id from label if not provided
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700"
        >
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}

      <input
        id={inputId}
        ref={ref}
        className={clsx(
          'block w-full rounded-lg border px-3 py-2 text-sm shadow-sm transition-colors',
          'placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-0',
          error
            ? 'border-red-400 bg-red-50 focus:border-red-400 focus:ring-red-400'
            : 'border-gray-300 bg-white focus:border-primary-500'
        )}
        {...rest}
      />

      {hint && !error && (
        <p className="text-xs text-gray-500">{hint}</p>
      )}

      {error && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  )
})

export default Input
