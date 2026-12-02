import { API_ENDPOINTS } from "@/config/api";
import { apiRequest } from "./apiClient";

const endpoints = API_ENDPOINTS.ADMIN.USERS;

export const adminUserService = {
  list(params: {
    search: string;
    role: string;
    status: string;
    page: number;
    limit: number;
  }) {
    const query = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)]),
    );
    return apiRequest(`${endpoints.LIST}?${query}`);
  },
  create(data: Record<string, string>) {
    return apiRequest(endpoints.CREATE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  update(id: number, data: Record<string, string>) {
    return apiRequest(endpoints.UPDATE(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },
  remove(id: number) {
    return apiRequest(endpoints.DELETE(id), { method: "DELETE" });
  },
};
