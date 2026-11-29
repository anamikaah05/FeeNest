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
  update: (id, payload) => api.put(`/users/${id}`, payload),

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

  /**
   * Force-reset a user's password.
   * @param {string|number} id
   * @param {string} new_password
   */
  resetPassword: (id, new_password) =>
    api.post(`/users/${id}/reset-password`, { new_password }),
}

export const getUsers = (params) => userService.list(params)
export const getUserById = (id) => userService.get(id)
export const createUser = (payload) => userService.create(payload)
export const updateUser = (id, payload) => userService.update(id, payload)
export const updateUserStatus = (id, status) => userService.update(id, { status })
export const deactivateUser = (id) => userService.deactivate(id)
export const deleteUser = (id) => userService.delete(id)
export const resetUserPassword = (id, newPassword) =>
  userService.resetPassword(id, newPassword)

export default userService
