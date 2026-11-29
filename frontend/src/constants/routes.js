// ─────────────────────────────────────────────────────────────
// Centralised route path constants.
// Import from here instead of hard-coding strings in Link/navigate.
// ─────────────────────────────────────────────────────────────

export const ROUTES = {
  // ── Public ──────────────────────────────────────────────────
  LOGIN:           '/login',
  FORGOT_PASSWORD: '/forgot-password',

  // ── Platform Admin ──────────────────────────────────────────
  PLATFORM_DASHBOARD:    '/platform/dashboard',
  PLATFORM_ORGS:         '/platform/organizations',
  PLATFORM_ORGS_NEW:     '/platform/organizations/new',
  PLATFORM_ORG_DETAIL:   '/platform/organizations/:id',

  // ── Org Admin ───────────────────────────────────────────────
  ORG_DASHBOARD:    '/org/dashboard',
  ORG_BRANCHES:     '/org/branches',
  ORG_USERS:        '/org/users',
  ORG_USERS_NEW:    '/org/users/new',
  ORG_USER_DETAIL:  '/org/users/:id',
  ORG_MEMBERS:      '/org/members',
  ORG_MEMBERS_NEW:  '/org/members/new',
  ORG_MEMBER_DETAIL:'/org/members/:id',
  ORG_GROUPS:       '/org/groups',
  ORG_GROUP_DETAIL: '/org/groups/:id',

  // ── Finance Staff ───────────────────────────────────────────
  FINANCE_DASHBOARD: '/finance/dashboard',

  // ── Staff ───────────────────────────────────────────────────
  STAFF_DASHBOARD: '/staff/dashboard',

  // ── Member ──────────────────────────────────────────────────
  MEMBER_PORTAL: '/member/portal',
}

/**
 * Replaces :id in a route pattern with an actual id.
 * @param {string} pattern  e.g. ROUTES.PLATFORM_ORG_DETAIL
 * @param {string|number} id
 * @returns {string}
 */
export function buildRoute(pattern, id) {
  return pattern.replace(':id', id)
}
