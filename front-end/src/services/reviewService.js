import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

function withQuery(path, params = {}) {
	const query = new URLSearchParams()
	Object.entries(params).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== '') query.append(key, String(value))
	})
	const text = query.toString()
	return text ? `${path}?${text}` : path
}

const sendJson = (url, method, data) => apiRequest(url, {
	method,
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(data),
})

/** Đánh giá & bình luận sản phẩm (public + admin). */
export const reviewService = {
	listProductReviews: (productId, params = {}, signal) =>
		apiRequest(withQuery(API_ENDPOINTS.PRODUCTS.REVIEWS(productId), params), { signal }),
	submitReview: (productId, review) =>
		sendJson(API_ENDPOINTS.PRODUCTS.REVIEWS(productId), 'POST', review),
	listAdminReviews: (params = {}, signal) =>
		apiRequest(withQuery(API_ENDPOINTS.ADMIN.PRODUCT_REVIEWS.LIST, params), { signal }),
	updateReviewStatus: (id, status) =>
		sendJson(API_ENDPOINTS.ADMIN.PRODUCT_REVIEWS.STATUS(id), 'PATCH', { status }),
	deleteReview: id =>
		apiRequest(API_ENDPOINTS.ADMIN.PRODUCT_REVIEWS.DELETE(id), { method: 'DELETE' }),
}

export const REVIEW_MAX_LENGTH = 2000
