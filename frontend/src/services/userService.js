import api from '@/utils/api'
import { buildQueryString } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// User Service — manage staff accounts within an organization.
// ─────────────────────────────────────────────────────────────

const userService = {
  /**
   * List staff users for the current organization.
   * @param {{ page?: number, search?: string, role?: string }} params
   */
  list: (params = {}) =>
    api.get(`/users/${buildQueryString(params)}`),

  /**
   * Get a single user.
   * @param {string|number} id
   */
  get: (id) => api.get(`/users/${id}/`),

  /**
   * Create a new staff user.
   * @param {{ full_name: string, email: string, password: string, role: string }} payload
   */
  create: (payload) => api.post('/users/', payload),

  /**
   * Update user fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/users/${id}/`, payload),

  /**
   * Deactivate a user account.
   * @param {string|number} id
   */
  deactivate: (id) => api.post(`/users/${id}/deactivate/`),

  /**
   * Delete a user.
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/users/${id}/`),
}

export default userService
