import { API_ENDPOINTS } from "../config/api";
import { apiRequest } from "./apiClient";

const adminOrderService = {
    async getAll(params = {}, { signal } = {}) {
        const query = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                query.append(key, String(value));
            }
        });

        const suffix = query.toString() ? `?${query.toString()}` : "";

        return apiRequest(
            `${API_ENDPOINTS.ADMIN.ORDERS.LIST}${suffix}`,
            { method: "GET", signal }
        );
    },

    async getById(id) {
        return apiRequest(
            API_ENDPOINTS.ADMIN.ORDERS.DETAIL(id),
            { method: "GET" }
        );
    },

    async updateStatus(id, status) {
        return apiRequest(
            API_ENDPOINTS.ADMIN.ORDERS.UPDATE_STATUS(id),
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status }),
            }
        );
    },
};

export default adminOrderService;
