import { API_ENDPOINTS } from '../config/api';
import { apiRequest } from './apiClient';

export const categoryAttributeService = {
    // Lấy danh sách thuộc tính công khai của danh mục
    getPublicAll(categoryId) {
        return apiRequest(
            API_ENDPOINTS.CATEGORIES.ATTRIBUTES(categoryId),
            { method: 'GET' }
        );
    },

    // Lấy danh sách thuộc tính trong trang quản trị
    getAll(categoryId) {
        return apiRequest(
            API_ENDPOINTS.CATEGORIES.ADMIN_ATTRIBUTES(categoryId),
            { method: 'GET' }
        );
    },

    // Thêm thuộc tính cho danh mục
    create(categoryId, data) {
        return apiRequest(
            API_ENDPOINTS.CATEGORIES.ADMIN_ATTRIBUTES(categoryId),
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            }
        );
    },

    // Cập nhật thuộc tính
    update(attributeId, data) {
        return apiRequest(
            API_ENDPOINTS.CATEGORY_ATTRIBUTES.UPDATE(attributeId),
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            }
        );
    },

    // Xóa thuộc tính
    delete(attributeId) {
        return apiRequest(
            API_ENDPOINTS.CATEGORY_ATTRIBUTES.DELETE(attributeId),
            { method: 'DELETE' }
        );
    },
};

export default categoryAttributeService;