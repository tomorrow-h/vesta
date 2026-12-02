import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

export const categoryService = {
    // Lấy danh sách danh mục công khai
    getAll(params = {}) {
        const query = new URLSearchParams(params).toString()

        const endpoint = query
            ? `${API_ENDPOINTS.CATEGORIES.LIST}?${query}`
            : API_ENDPOINTS.CATEGORIES.LIST

        return apiRequest(endpoint, {
            method: 'GET',
        })
    },

    // Lấy danh sách danh mục dành cho Admin
    getAdminAll(params = {}) {
        const queryParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                queryParams.append(key, String(value));
            }
        });

        const query = queryParams.toString();

        const endpoint = query
            ? `${API_ENDPOINTS.CATEGORIES.ADMIN_LIST}?${query}`
            : API_ENDPOINTS.CATEGORIES.ADMIN_LIST;

        return apiRequest(endpoint);
    },

    // Lấy chi tiết danh mục
    getById(id) {
        return apiRequest(API_ENDPOINTS.CATEGORIES.DETAIL(id), {
            method: 'GET',
        })
    },

    // Thêm danh mục
    create(data) {
        return apiRequest(API_ENDPOINTS.CATEGORIES.CREATE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
    },

    // Cập nhật danh mục
    update(id, data) {
        return apiRequest(API_ENDPOINTS.CATEGORIES.UPDATE(id), {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        })
    },

    // Xóa danh mục
    delete(id) {
        return apiRequest(API_ENDPOINTS.CATEGORIES.DELETE(id), {
            method: 'DELETE',
        })
    },
}