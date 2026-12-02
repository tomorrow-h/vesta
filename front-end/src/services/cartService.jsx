import { API_ENDPOINTS } from '../config/api';
import { apiRequest } from './apiClient';

const cartService = {
    getCart() {
        return apiRequest(API_ENDPOINTS.CART.DETAIL);
    },

    addItem(productId, quantity = 1) {
        return apiRequest(API_ENDPOINTS.CART.ITEMS, {
            method: 'POST',
            body: JSON.stringify({
                productId: Number(productId),
                quantity: Number(quantity),
            }),
        });
    },

    updateItem(id, quantity) {
        return apiRequest(API_ENDPOINTS.CART.ITEM(id), {
            method: 'PUT',
            body: JSON.stringify({
                quantity: Number(quantity),
            }),
        });
    },

    removeItem(id) {
        return apiRequest(API_ENDPOINTS.CART.ITEM(id), {
            method: 'DELETE',
        });
    },

    clear() {
        return apiRequest(API_ENDPOINTS.CART.CLEAR, {
            method: 'DELETE',
        });
    },
};

export default cartService;