import api from '@/utils/api'

// ─────────────────────────────────────────────────────────────
// Auth Service — wraps all /auth/* API calls.
// ─────────────────────────────────────────────────────────────

const authService = {
  /**
   * Log in and receive access token + user object.
   * @param {{ email: string, password: string }} credentials
   */
  login: (credentials) => api.post('/auth/login/', credentials),

  /**
   * Log out (invalidates the refresh token server-side if applicable).
   */
  logout: () => api.post('/auth/logout/'),

  /**
   * Refresh the access token using a refresh token stored in an httpOnly cookie
   * (or send it explicitly if your backend expects it in the body).
   */
  refreshToken: (refreshToken) =>
    api.post('/auth/token/refresh/', { refresh: refreshToken }),

  /**
   * Fetch the currently authenticated user's profile.
   * @returns {Promise<{ id, email, full_name, role, organization_id }>}
   */
  getMe: () => api.get('/auth/me/'),

  /**
   * Request a password reset email.
   * @param {{ email: string }} payload
   */
  forgotPassword: (payload) => api.post('/auth/password/reset/', payload),

  /**
   * Confirm password reset with token + new password.
   * @param {{ uid: string, token: string, new_password: string }} payload
   */
  resetPassword: (payload) => api.post('/auth/password/reset/confirm/', payload),

  /**
   * Change the authenticated user's password.
   * @param {{ old_password: string, new_password: string }} payload
   */
  changePassword: (payload) => api.post('/auth/password/change/', payload),
}

export default authService
