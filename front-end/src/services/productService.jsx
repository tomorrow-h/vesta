import { API_ENDPOINTS } from "../config/api";
import { apiRequest } from "./apiClient";

export const productService = {
    // Lấy danh sách sản phẩm admin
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

        const endpoint = query
            ? `${API_ENDPOINTS.PRODUCTS.ADMIN_LIST}?${query}`
            : API_ENDPOINTS.PRODUCTS.ADMIN_LIST;

        return apiRequest(endpoint, {
            method: "GET",
        });
    },

    getPublicAll(params = {}) {
        const queryParams = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                queryParams.append(key, String(value));
            }
        });

        const query = queryParams.toString();

        const endpoint = query
            ? `/products?${query}`
            : "/products";

        return apiRequest(endpoint, {
            method: "GET",
        });
    },

    // Lấy chi tiết sản phẩm public
    getById(id) {
        return apiRequest(
            API_ENDPOINTS.PRODUCTS.DETAIL(id),
            { method: "GET" }
        );
    },

    // Lấy chi tiết sản phẩm admin
    getAdminById(id) {
        return apiRequest(
            `/admin/products/${encodeURIComponent(id)}`,
            { method: "GET" }
        );
    },

    // Thêm sản phẩm
    create(formData) {
        if (!(formData instanceof FormData)) {
            throw new Error("Dữ liệu sản phẩm phải là FormData.");
        }

        return apiRequest(API_ENDPOINTS.PRODUCTS.CREATE, {
            method: "POST",
            body: formData,
        });
    },

    // Cập nhật thông tin sản phẩm
    update(id, data) {
        return apiRequest(
            API_ENDPOINTS.PRODUCTS.UPDATE(id),
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            }
        );
    },

    // Cập nhật ảnh đại diện
    updateThumbnail(id, file) {
        const body = new FormData();
        body.append("thumbnail", file);

        return apiRequest(
            `/admin/products/${encodeURIComponent(id)}/thumbnail`,
            {
                method: "POST",
                body,
            }
        );
    },

    // Thêm ảnh chi tiết
    addImages(id, files) {
        const body = new FormData();

        files.forEach((file) => {
            body.append("images[]", file);
        });

        return apiRequest(
            `/admin/products/${encodeURIComponent(id)}/images`,
            {
                method: "POST",
                body,
            }
        );
    },

    // Xóa sản phẩm
    delete(id) {
        return apiRequest(
            API_ENDPOINTS.PRODUCTS.DELETE(id),
            { method: "DELETE" }
        );
    },

    // Lấy cấu hình thuộc tính theo danh mục
    getCategoryAttributes(categoryId) {
        return apiRequest(
            `/categories/${encodeURIComponent(categoryId)}/attributes`,
            { method: "GET" }
        );
    },

    // Lấy giá trị thuộc tính của sản phẩm
    getProductAttributes(id) {
        return apiRequest(
            `/admin/products/${encodeURIComponent(id)}/attributes`,
            { method: "GET" }
        );
    },
};