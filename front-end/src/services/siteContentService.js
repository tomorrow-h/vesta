import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

function sendJson(path, method, data) {
  return apiRequest(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export const siteContentService = {
  // keys: danh sách page key, VD ['home_banner', 'contact_info']
  getPages: keys => apiRequest(keys?.length
    ? `${API_ENDPOINTS.CONTENT.PAGES}?keys=${encodeURIComponent(keys.join(','))}`
    : API_ENDPOINTS.CONTENT.PAGES),
  getAdminPages: () => apiRequest(API_ENDPOINTS.CONTENT.ADMIN_PAGES),
  savePage: (key, data) => sendJson(API_ENDPOINTS.CONTENT.SAVE_PAGE(key), 'PUT', data),
  submitContact: data => sendJson(API_ENDPOINTS.CONTENT.SUBMIT_CONTACT, 'POST', data),
  listContacts: (params = {}) => {
    const query = new URLSearchParams({ page: 1, limit: 10, ...params })
    return apiRequest(`${API_ENDPOINTS.ADMIN.CONTACTS.LIST}?${query}`)
  },
  getContact: id => apiRequest(API_ENDPOINTS.ADMIN.CONTACTS.DETAIL(id)),
  updateContactStatus: (id, status) => sendJson(API_ENDPOINTS.ADMIN.CONTACTS.STATUS(id), 'PATCH', { status }),
  saveContactReply: (id, reply) => sendJson(API_ENDPOINTS.ADMIN.CONTACTS.REPLY(id), 'POST', { admin_reply: reply }),
  deleteContact: id => apiRequest(API_ENDPOINTS.ADMIN.CONTACTS.DELETE(id), { method: 'DELETE' }),
}
