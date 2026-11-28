import React from 'react';
import { Inbox } from 'lucide-react';

/**
 * EmptyState display component.
 * @param {Object} props
 * @param {React.ReactNode} [props.icon]
 * @param {string} [props.title='No records found']
 * @param {string} [props.description='There are no items to display at this time.']
 * @param {React.ReactNode} [props.action]
 */
export default function EmptyState({
  icon,
  title = 'No records found',
  description = 'There are no items to display at this time.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 mb-3">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <h4 className="text-sm font-semibold text-gray-900 mb-1">{title}</h4>
      <p className="text-xs text-gray-500 max-w-sm mb-4">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
