import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

/**
 * Search input with debounce support.
 * @param {Object} props
 * @param {string} [props.value='']
 * @param {function} props.onChange
 * @param {string} [props.placeholder='Search...']
 * @param {number} [props.debounce=300]
 * @param {string} [props.className='']
 */
export default function SearchInput({
  value = '',
  onChange,
  placeholder = 'Search...',
  debounce = 300,
  className = '',
}) {
  const [innerVal, setInnerVal] = useState(value);

  useEffect(() => {
    setInnerVal(value);
  }, [value]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (innerVal !== value) {
        onChange?.(innerVal);
      }
    }, debounce);
    return () => clearTimeout(handler);
  }, [innerVal, debounce, onChange, value]);

  const handleClear = () => {
    setInnerVal('');
    onChange?.('');
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 absolute left-3 text-gray-400 pointer-events-none" />
      <input
        type="text"
        value={innerVal}
        onChange={(e) => setInnerVal(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all placeholder:text-gray-400"
      />
      {innerVal && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 p-0.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
