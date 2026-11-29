import api from '@/utils/api'
import { buildQueryString } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// Organization Service — platform-admin CRUD for organizations.
// ─────────────────────────────────────────────────────────────

const organizationService = {
  /**
   * List all organizations (paginated + filterable).
   * @param {{ page?: number, search?: string, status?: string }} params
   */
  list: (params = {}) =>
    api.get(`/organizations${buildQueryString(params)}`),

  /**
   * Fetch a single organization by ID.
   * @param {string|number} id
   */
  get: (id) => api.get(`/organizations/${id}`),

  /**
   * Create a new organization (and its initial admin account).
   * @param {object} payload
   */
  create: (payload) => api.post('/organizations', payload),

  /**
   * Update organization fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/organizations/${id}`, payload),

  /**
   * Activate an organization.
   * @param {string|number} id
   */
  activate: (id) => api.post(`/organizations/${id}/activate`),

  /**
   * Suspend an organization.
   * @param {string|number} id
   */
  suspend: (id) => api.post(`/organizations/${id}/suspend`),

  /**
   * Delete an organization (platform admin only, use with care).
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/organizations/${id}`),

  /**
   * Reset the organization admin's password.
   * @param {string|number} id
   * @param {string} new_password
   */
  resetAdminPassword: (id, new_password) =>
    api.post(`/organizations/${id}/reset-admin-password`, { new_password }),
}

export const getOrganizations = (params) => organizationService.list(params)
export const getOrganizationById = (id) => organizationService.get(id)
export const createOrganization = (payload) => organizationService.create(payload)
export const updateOrganization = (id, payload) => organizationService.update(id, payload)
export const updateOrganizationStatus = (id, status) =>
  status === 'active' ? organizationService.activate(id) : organizationService.suspend(id)
export const deleteOrganization = (id) => organizationService.delete(id)
export const resetOrganizationAdminPassword = (id, newPassword) =>
  organizationService.resetAdminPassword(id, newPassword)

export default organizationService
