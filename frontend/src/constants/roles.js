// ─────────────────────────────────────────────────────────────
// Role constants used throughout the app.
// Always reference these instead of raw strings to avoid typos.
// ─────────────────────────────────────────────────────────────

/** All possible user roles in the system */
export const ROLES = {
  PLATFORM_ADMIN: 'platform_admin',
  ORG_ADMIN:      'org_admin',
  FINANCE_STAFF:  'finance_staff',
  STAFF:          'staff',
  MEMBER:         'member',
}

/** Human-readable labels for each role (useful for UI display) */
export const ROLE_LABELS = {
  platform_admin: 'Platform Administrator',
  org_admin:      'Organization Administrator',
  finance_staff:  'Finance / Payment Staff',
  staff:          'Staff / Coordinator',
  member:         'Student / Member',
}

/** Roles that can access platform-level (cross-org) features */
export const PLATFORM_ROLES = [ROLES.PLATFORM_ADMIN]

/** Roles that can manage organizations and their settings */
export const ORG_MANAGEMENT_ROLES = [ROLES.PLATFORM_ADMIN, ROLES.ORG_ADMIN]

/** Roles that can view/manage financial data */
export const FINANCE_AND_ABOVE = [
  ROLES.PLATFORM_ADMIN,
  ROLES.ORG_ADMIN,
  ROLES.FINANCE_STAFF,
]

/**
 * Returns the default landing path for a given role string.
 * @param {string} role
 * @returns {string} route path
 */
export function getDefaultRouteForRole(role) {
  switch (role) {
    case ROLES.PLATFORM_ADMIN: return '/platform/dashboard'
    case ROLES.ORG_ADMIN:      return '/org/dashboard'
    case ROLES.FINANCE_STAFF:  return '/finance/dashboard'
    case ROLES.STAFF:          return '/staff/dashboard'
    case ROLES.MEMBER:         return '/member/portal'
    default:                   return '/login'
  }
}
