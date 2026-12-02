import { API_ENDPOINTS } from "../config/api";
import { apiRequest } from "./apiClient";

const adminCartService = {
    getAll(params = {}) {
        const queryParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                queryParams.append(key, String(value));
            }
        });

        const query = queryParams.toString();
        const endpoint = API_ENDPOINTS.ADMIN.CARTS;

        return apiRequest(
            query ? `${endpoint}?${query}` : endpoint
        );
    },

    getById(id) {
        return apiRequest(`${API_ENDPOINTS.ADMIN.CARTS}/${id}`);
    },
};

export default adminCartService;