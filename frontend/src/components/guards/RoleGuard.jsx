import React from 'react';
import useAuth from '@/hooks/useAuth';

/**
 * Conditional renderer: renders children only if current user has an allowed role.
 * @param {Object} props
 * @param {string[]} props.roles - Array of allowed role strings
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.fallback=null] - Rendered if role does not match
 */
export default function RoleGuard({ roles, children, fallback = null }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return fallback;
  }

  return children;
}
