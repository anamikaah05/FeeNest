import React from 'react';
import Spinner from './Spinner';
import EmptyState from './EmptyState';

/**
 * Reusable data Table component.
 * @param {Object} props
 * @param {Array<{key: string, header: string, render?: function, className?: string}>} props.columns
 * @param {Array<Object>} props.data
 * @param {boolean} [props.isLoading=false]
 * @param {string} [props.emptyMessage='No records found']
 * @param {function} [props.onRowClick]
 */
export default function Table({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = 'No records found',
  onRowClick,
}) {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white rounded-xl border border-gray-100">
        <Spinner size="lg" />
        <p className="mt-3 text-sm text-gray-500">Loading data...</p>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <EmptyState title={emptyMessage} />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto bg-white rounded-xl border border-gray-100 shadow-sm">
      <table className="w-full text-left text-sm text-gray-600">
        <thead className="bg-gray-50/75 border-b border-gray-100 text-xs font-semibold uppercase text-gray-500 tracking-wider">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={col.key || idx}
                className={`py-3.5 px-4 ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map((row, rowIdx) => (
            <tr
              key={row.id || rowIdx}
              onClick={() => onRowClick?.(row)}
              className={`hover:bg-gray-50/60 transition ${
                onRowClick ? 'cursor-pointer' : ''
              }`}
            >
              {columns.map((col, colIdx) => (
                <td
                  key={col.key || colIdx}
                  className={`py-3.5 px-4 ${col.className || ''}`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
