import React from 'react';
import { NavLink } from 'react-router-dom';
import useAuth from '@/hooks/useAuth';
import { ROLES, ROLE_LABELS } from '@/constants/roles';
import { ROUTES } from '@/constants/routes';
import {
  LayoutDashboard,
  Building2,
  GitBranch,
  Users,
  GraduationCap,
  Layers,
  CreditCard,
  LogOut,
  ShieldCheck,
  ClipboardList,
} from 'lucide-react';

/**
 * Role-aware sidebar navigation.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();

  const getNavLinks = () => {
    if (!user) return [];

    switch (user.role) {
      case ROLES.PLATFORM_ADMIN:
        return [
          { name: 'Dashboard', to: ROUTES.PLATFORM_DASHBOARD, icon: LayoutDashboard },
          { name: 'Organizations', to: ROUTES.PLATFORM_ORGS, icon: Building2 },
        ];
      case ROLES.ORG_ADMIN:
        return [
          { name: 'Dashboard', to: ROUTES.ORG_DASHBOARD, icon: LayoutDashboard },
          { name: 'Branches', to: ROUTES.ORG_BRANCHES, icon: GitBranch },
          { name: 'Staff Users', to: ROUTES.ORG_USERS, icon: Users },
          { name: 'Members / Students', to: ROUTES.ORG_MEMBERS, icon: GraduationCap },
          { name: 'Groups / Batches', to: ROUTES.ORG_GROUPS, icon: Layers },
        ];
      case ROLES.FINANCE_STAFF:
        return [
          { name: 'Finance Dashboard', to: ROUTES.FINANCE_DASHBOARD, icon: CreditCard },
        ];
      case ROLES.STAFF:
        return [
          { name: 'Staff Dashboard', to: ROUTES.STAFF_DASHBOARD, icon: ClipboardList },
        ];
      case ROLES.MEMBER:
        return [
          { name: 'My Fee Portal', to: ROUTES.MEMBER_PORTAL, icon: CreditCard },
        ];
      default:
        return [];
    }
  };

  const links = getNavLinks();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-tight">FeeNest</h1>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              Management Suite
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Main Menu
          </p>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-primary-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Current user & logout */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-slate-800/50 mb-2">
            <div className="w-8 h-8 rounded-full bg-primary-700/80 text-white flex items-center justify-center text-xs font-semibold">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {user?.full_name || 'User'}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                {ROLE_LABELS[user?.role] || user?.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
