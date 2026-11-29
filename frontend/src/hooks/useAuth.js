import useAuthStore from '@/store/authStore'
import { ROLES, ROLE_LABELS, getDefaultRouteForRole } from '@/constants/roles'

// ─────────────────────────────────────────────────────────────
// useAuth — convenience hook wrapping the auth store.
// Components should import from here rather than the store directly
// so that all auth-related helpers live in one place.
// ─────────────────────────────────────────────────────────────

/**
 * @returns {{
 *   user: object|null,
 *   isAuthenticated: boolean,
 *   isLoading: boolean,
 *   error: string|null,
 *   role: string|null,
 *   roleLabel: string,
 *   isPlatformAdmin: boolean,
 *   isOrgAdmin: boolean,
 *   isFinanceStaff: boolean,
 *   isStaff: boolean,
 *   isMember: boolean,
 *   hasRole: (roles: string[]) => boolean,
 *   login: Function,
 *   logout: Function,
 *   initializeAuth: Function,
 *   clearError: Function,
 *   defaultRoute: string,
 * }}
 */
export function useAuth() {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    initializeAuth,
    clearError,
  } = useAuthStore()

  const role = user?.role ?? null

  /**
   * Returns true if the current user has at least one of the given roles.
   * @param {string[]} roles
   */
  const hasRole = (roles) => (role ? roles.includes(role) : false)

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    role,
    roleLabel: role ? ROLE_LABELS[role] : '',
    isPlatformAdmin: role === ROLES.PLATFORM_ADMIN,
    isOrgAdmin:      role === ROLES.ORG_ADMIN,
    isFinanceStaff:  role === ROLES.FINANCE_STAFF,
    isStaff:         role === ROLES.STAFF,
    isMember:        role === ROLES.MEMBER,
    hasRole,
    login,
    logout,
    initializeAuth,
    clearError,
    defaultRoute: getDefaultRouteForRole(role),
  }
}

export default useAuth
