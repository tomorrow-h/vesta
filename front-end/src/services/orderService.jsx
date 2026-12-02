
import { apiRequest } from "./apiClient";

const unwrapData = (response) => response?.data ?? response;

const extractOrderId = (response) => {
    const data = unwrapData(response);

    // Hỗ trợ các cấu trúc response phổ biến.
    const candidates = [
        data?.id,
        data?.order?.id,
        data?.order_id,
        data?.orderId,
        data?.data?.id,
    ];

    const id = candidates.find(
        (value) =>
            (typeof value === "number" && Number.isFinite(value)) ||
            (typeof value === "string" && value.trim() !== "")
    );

    return id ?? null;
};

const orderService = {
    /**
     * Tạo đơn hàng từ giỏ hàng hiện tại.
     */
    async create(data) {
        const response = await apiRequest("/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        console.log("Create order response:", response);

        const orderId = extractOrderId(response);

        if (orderId === null) {
            throw new Error(
                response?.message ||
                "Không lấy được ID đơn hàng từ máy chủ. Vui lòng kiểm tra response API."
            );
        }

        return this.getById(orderId);
    },

    /**
     * Lấy chi tiết đơn hàng.
     */
    async getById(id) {
        if (
            id === null ||
            id === undefined ||
            typeof id === "object" ||
            String(id).trim() === ""
        ) {
            throw new Error("ID đơn hàng không hợp lệ.");
        }

        const response = await apiRequest(
            `/orders/${encodeURIComponent(String(id))}`,
            {
                method: "GET",
            }
        );

        return unwrapData(response);
    },

    /**
     * Lấy danh sách đơn hàng của khách hàng.
     */
    async getMyOrders(params = {}) {
        const query = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (
                value !== undefined &&
                value !== null &&
                value !== ""
            ) {
                query.append(key, String(value));
            }
        });

        const suffix = query.toString()
            ? `?${query.toString()}`
            : "";

        const response = await apiRequest(`/orders${suffix}`, {
            method: "GET",
        });

        return unwrapData(response);
    },

    /**
     * Hủy đơn hàng.
     */
    async cancel(id) {
        if (
            id === null ||
            id === undefined ||
            typeof id === "object" ||
            String(id).trim() === ""
        ) {
            throw new Error("ID đơn hàng không hợp lệ.");
        }

        const response = await apiRequest(
            `/orders/${encodeURIComponent(String(id))}/cancel`,
            {
                method: "POST",
            }
        );

        return unwrapData(response);
    },
};

export default orderService;