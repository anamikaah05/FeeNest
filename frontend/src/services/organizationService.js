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
    api.get(`/organizations/${buildQueryString(params)}`),

  /**
   * Fetch a single organization by ID.
   * @param {string|number} id
   */
  get: (id) => api.get(`/organizations/${id}/`),

  /**
   * Create a new organization (and its initial admin account).
   * @param {object} payload
   */
  create: (payload) => api.post('/organizations/', payload),

  /**
   * Update organization fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/organizations/${id}/`, payload),

  /**
   * Activate an organization.
   * @param {string|number} id
   */
  activate: (id) => api.post(`/organizations/${id}/activate/`),

  /**
   * Suspend an organization.
   * @param {string|number} id
   */
  suspend: (id) => api.post(`/organizations/${id}/suspend/`),

  /**
   * Delete an organization (platform admin only, use with care).
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/organizations/${id}/`),
}

export default organizationService
