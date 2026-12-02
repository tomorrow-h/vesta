import { API_ENDPOINTS } from '../config/api';
import { apiRequest } from './apiClient';

export const FAQ_CATEGORIES = [
  { value: 'product', label: 'productMaterials' },
  { value: 'order', label: 'orderingPayment' },
  { value: 'shipping', label: 'deliveryInstallation' },
  { value: 'warranty', label: 'warrantyReturns' },
];

export const FAQ_CATEGORY_MAP = Object.fromEntries(
  FAQ_CATEGORIES.map((item) => [item.value, item.label])
);

function buildQuery(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      query.append(key, String(value));
    }
  });
  const qs = query.toString();
  return qs ? `?${qs}` : '';
}

export const faqService = {
  submitQuestion(data) {
    return apiRequest(API_ENDPOINTS.FAQS.LIST, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  getPublicAll(params = {}) {
    return apiRequest(`${API_ENDPOINTS.FAQS.LIST}${buildQuery(params)}`, {
      method: 'GET',
    });
  },

  getAdminAll(params = {}) {
    return apiRequest(`${API_ENDPOINTS.ADMIN.FAQS.LIST}${buildQuery(params)}`, {
      method: 'GET',
    });
  },

  getAdminById(id) {
    return apiRequest(API_ENDPOINTS.ADMIN.FAQS.DETAIL(id), {
      method: 'GET',
    });
  },

  create(data) {
    return apiRequest(API_ENDPOINTS.ADMIN.FAQS.CREATE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  update(id, data) {
    return apiRequest(API_ENDPOINTS.ADMIN.FAQS.UPDATE(id), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  delete(id) {
    return apiRequest(API_ENDPOINTS.ADMIN.FAQS.DELETE(id), {
      method: 'DELETE',
    });
  },
};

export default faqService;
