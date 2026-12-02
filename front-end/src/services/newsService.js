import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

const sendJson = (url, method, data) => apiRequest(url, {
	method,
	headers: { 'Content-Type': 'application/json' },
	body: JSON.stringify(data),
})

export const newsService = {
	listPosts: (params = {}, signal) => {
		const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== ''))
		return apiRequest(query.size ? `${API_ENDPOINTS.NEWS.LIST}?${query}` : API_ENDPOINTS.NEWS.LIST, { signal })
	},
	getPost: slug => apiRequest(API_ENDPOINTS.NEWS.DETAIL(slug)),
	listCategories: () => apiRequest(API_ENDPOINTS.NEWS_CATEGORIES.LIST),
	listComments: (id, page = 1, limit = 10) => apiRequest(`${API_ENDPOINTS.NEWS.COMMENTS(id)}?page=${page}&limit=${limit}`),
	submitComment: (id, content) => sendJson(API_ENDPOINTS.NEWS.COMMENTS(id), 'POST', { content }),
	listAdminPosts: (signal) => apiRequest(API_ENDPOINTS.ADMIN.NEWS.LIST, { signal }),
	getAdminPost: id => apiRequest(API_ENDPOINTS.ADMIN.NEWS.DETAIL(id)),
	savePost: (post, id) => sendJson(id ? API_ENDPOINTS.ADMIN.NEWS.UPDATE(id) : API_ENDPOINTS.ADMIN.NEWS.CREATE, id ? 'PUT' : 'POST', post),
	deletePost: id => apiRequest(API_ENDPOINTS.ADMIN.NEWS.DELETE(id), { method: 'DELETE' }),
	listAdminCategories: (signal) => apiRequest(API_ENDPOINTS.ADMIN.NEWS_CATEGORIES.LIST, { signal }),
	saveCategory: (category, id) => sendJson(id ? API_ENDPOINTS.ADMIN.NEWS_CATEGORIES.UPDATE(id) : API_ENDPOINTS.ADMIN.NEWS_CATEGORIES.CREATE, id ? 'PUT' : 'POST', category),
	deleteCategory: id => apiRequest(API_ENDPOINTS.ADMIN.NEWS_CATEGORIES.DELETE(id), { method: 'DELETE' }),
	listAdminComments: (signal) => apiRequest(API_ENDPOINTS.ADMIN.COMMENTS.LIST, { signal }),
	updateCommentStatus: (id, status) => sendJson(API_ENDPOINTS.ADMIN.COMMENTS.STATUS(id), 'PATCH', { status }),
	deleteComment: id => apiRequest(API_ENDPOINTS.ADMIN.COMMENTS.DELETE(id), { method: 'DELETE' }),
}

export function makeSlug(value) {
	return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
		.trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function shortDate(value, locale = 'vi', fallback = '') {
	if (!value) return fallback
	const date = new Date(value.replace(' ', 'T'))
	return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(locale)
}

export function displayPost(post) {
	return {
		...post,
		excerpt: post.summary || '',
		cover: post.thumbnailImage || '',
		date: post.publishedAt || post.createdAt || '',
		seoTitle: post.metaTitle || '',
		seoDescription: post.metaDescription || '',
	}
}
