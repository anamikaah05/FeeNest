import React from 'react';

/**
 * Reusable Card container component.
 * @param {Object} props
 * @param {string} [props.title] - Optional header title
 * @param {string} [props.subtitle] - Optional subtitle
 * @param {React.ReactNode} [props.actions] - Action buttons in header
 * @param {React.ReactNode} props.children - Card body content
 * @param {string} [props.className] - Additional CSS classes
 */
export default function Card({ title, subtitle, actions, children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden ${className}`}>
      {(title || actions) && (
        <div className="px-6 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h3 className="text-base font-semibold text-gray-900">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
}
