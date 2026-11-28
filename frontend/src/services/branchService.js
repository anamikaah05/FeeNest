import api from '@/utils/api'
import { buildQueryString } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// Branch Service — CRUD for branches within an organization.
// ─────────────────────────────────────────────────────────────

const branchService = {
  /**
   * List branches (filtered by the authenticated org automatically on backend).
   * @param {{ page?: number, search?: string }} params
   */
  list: (params = {}) =>
    api.get(`/branches/${buildQueryString(params)}`),

  /**
   * Get a single branch.
   * @param {string|number} id
   */
  get: (id) => api.get(`/branches/${id}/`),

  /**
   * Create a new branch.
   * @param {{ name: string, address?: string }} payload
   */
  create: (payload) => api.post('/branches/', payload),

  /**
   * Update branch fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/branches/${id}/`, payload),

  /**
   * Delete a branch.
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/branches/${id}/`),
}

export default branchService
