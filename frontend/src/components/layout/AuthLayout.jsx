import React from 'react';
import { ShieldCheck } from 'lucide-react';

/**
 * Centered layout wrapper for authentication pages (Login, Forgot Password).
 * @param {Object} props
 * @param {React.ReactNode} props.children
 * @param {string} [props.title]
 * @param {string} [props.subtitle]
 */
export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary-600 text-white shadow-md shadow-primary-500/20 mb-3">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          FeeNest
        </h1>
        <p className="text-xs text-primary-600 font-medium tracking-wide uppercase mt-1">
          Fee & Finance Management Platform
        </p>
        {title && (
          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            {title}
          </h2>
        )}
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500">
            {subtitle}
          </p>
        )}
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm sm:rounded-2xl border border-gray-100 sm:px-10">
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} FeeNest. Secure Multi-Organization Platform.
        </p>
      </div>
    </div>
  );
}
