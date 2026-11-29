import api from '@/utils/api'
import { buildQueryString } from '@/utils/helpers'

// ─────────────────────────────────────────────────────────────
// Member Service — CRUD for student/member records.
// ─────────────────────────────────────────────────────────────

const memberService = {
  /**
   * List members for the current organization.
   * @param {{ page?: number, search?: string, branch_id?: string, group_id?: string, status?: string }} params
   */
  list: (params = {}) =>
    api.get(`/members/${buildQueryString(params)}`),

  /**
   * Get a single member with their fee status.
   * @param {string|number} id
   */
  get: (id) => api.get(`/members/${id}/`),

  /**
   * Create a new member.
   * @param {object} payload
   */
  create: (payload) => api.post('/members/', payload),

  /**
   * Update member fields.
   * @param {string|number} id
   * @param {object} payload
   */
  update: (id, payload) => api.patch(`/members/${id}/`, payload),

  /**
   * Deactivate a member account.
   * @param {string|number} id
   */
  deactivate: (id) => api.post(`/members/${id}/deactivate/`),

  /**
   * Delete a member record.
   * @param {string|number} id
   */
  delete: (id) => api.delete(`/members/${id}/`),
}

export const getMembers = (params) => memberService.list(params)
export const getMemberById = (id) => memberService.get(id)
export const createMember = (payload) => memberService.create(payload)
export const updateMember = (id, payload) => memberService.update(id, payload)
export const updateMemberStatus = (id, status) => memberService.update(id, { status })
export const getMemberGroups = (id) => api.get(`/members/${id}/groups/`)
export const deactivateMember = (id) => memberService.deactivate(id)
export const deleteMember = (id) => memberService.delete(id)

export default memberService
