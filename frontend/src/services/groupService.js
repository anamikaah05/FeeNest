import api from '@/utils/api'
import { buildQueryString } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// Group Service — manage groups (classes/cohorts) within an org.
// ─────────────────────────────────────────────────────────────

const groupService = {
  /**
   * List groups for the current organization.
   * @param {{ page?: number, search?: string, branch_id?: string }} params
   */
  list: (params = {}) =>
    api.get(`/groups/${buildQueryString(params)}`),

  /**
   * Get a single group with its member list.
   * @param {string|number} id
   */
  get: (id) => api.get(`/groups/${id}/`),

  /**
   * Create a new group.
   * @param {{ name: string, description?: string, branch_id: string }} payload
   */
  create: (payload) => api.post('/groups/', payload),

  /**
   * Update group fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/groups/${id}/`, payload),

  /**
   * Delete a group.
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/groups/${id}/`),

  /**
   * Add a member to a group.
   * @param {string|number} groupId
   * @param {string|number} memberId
   */
  addMember: (groupId, memberId) =>
    api.post(`/groups/${groupId}/members/`, { member_id: memberId }),

  /**
   * Remove a member from a group.
   * @param {string|number} groupId
   * @param {string|number} memberId
   */
  removeMember: (groupId, memberId) =>
    api.delete(`/groups/${groupId}/members/${memberId}/`),
}

export default groupService
