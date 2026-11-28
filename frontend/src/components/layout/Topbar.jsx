import React from 'react';
import useAuth from '@/hooks/useAuth';
import { Menu, Bell, User } from 'lucide-react';
import { ROLE_LABELS } from '@/constants/roles';

/**
 * Top bar header with mobile menu trigger, notifications bell, and user avatar.
 */
export default function Topbar({ onMenuClick, title = 'FeeNest Portal' }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-100 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-base sm:text-lg font-semibold text-gray-800">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications Icon (Placeholder for Module 3) */}
        <button
          type="button"
          className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary-600" />
        </button>

        {/* User Info Capsule */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
          <div className="w-8 h-8 rounded-full bg-primary-50 text-primary-700 border border-primary-100 flex items-center justify-center text-xs font-semibold">
            {user?.full_name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-gray-800 leading-tight">
              {user?.full_name || 'Signed In'}
            </p>
            <p className="text-[10px] text-gray-400 font-medium">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
