import { mockCategories, mockProducts } from './data/products'
import {
    mockComments,
    mockContacts,
    mockNews,
    mockNewsCategories,
    mockPages,
    mockReviewers,
    mockReviewTemplates,
} from './data/content'

const pad = value => String(value).padStart(2, '0')

/** Định dạng giống MySQL: "YYYY-MM-DD HH:mm:ss". */
export function sqlDate(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const hoursAgo = hours => sqlDate(new Date(Date.now() - hours * 3600 * 1000))

function buildReviews(products) {
    const published = products.filter(product => product.status === 'published').slice(0, 6)
    const reviews = []
    published.forEach((product, productIndex) => {
        for (let offset = 0; offset < 5; offset++) {
            const template = mockReviewTemplates[(productIndex * 3 + offset) % mockReviewTemplates.length]
            const reviewer = mockReviewers[(template.reviewer + productIndex) % mockReviewers.length]
            reviews.push({
                id: reviews.length + 1,
                productId: product.id,
                userId: reviewer.id,
                rating: template.rating,
                content: template.content,
                status: template.status,
                date: hoursAgo(template.hoursAgo + productIndex * 5),
            })
        }
    })
    return reviews
}

/**
 * In-memory "database" for mock mode. Mutations persist until the page reloads,
 * so admin actions (approve, reply, edit...) are visible on public pages.
 */
const products = structuredClone(mockProducts).map(product => ({
    ...product,
    createdAt: hoursAgo(product.id * 30),
    updatedAt: hoursAgo(product.id * 30),
}))

export const db = {
    categories: structuredClone(mockCategories),
    products,
    pages: structuredClone(mockPages),
    faqs: [],
    newsCategories: structuredClone(mockNewsCategories),
    news: mockNews.map(({ daysAgo, ...post }) => ({
        ...post,
        publishedAt: post.status === 'published' ? hoursAgo(daysAgo * 24) : null,
        createdAt: hoursAgo(daysAgo * 24 + 2),
    })),
    users: structuredClone(mockReviewers),
    comments: mockComments.map(({ hoursAgo: hours, ...comment }) => ({ ...comment, date: hoursAgo(hours) })),
    reviews: buildReviews(products),
    contacts: mockContacts.map(({ hoursAgo: hours, ...contact }) => ({
        ...contact,
        repliedBy: contact.adminReply ? 1 : null,
        repliedAt: contact.adminReply ? hoursAgo(hours - 3) : null,
        createdAt: hoursAgo(hours),
        updatedAt: hoursAgo(hours),
    })),
}

export function nextId(items) {
    return items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}

export function ok(data = {}, message = 'OK') {
    return { success: true, message, data }
}

/** Throw an error shaped like services/apiClient errors. */
export function fail(status, message, errors) {
    const error = new Error(message)
    error.status = status
    error.data = { success: false, message, data: errors ? { errors } : {} }
    throw error
}

export function paginate(items, query, defaultLimit = 10) {
    const page = Math.max(1, Number(query.get('page')) || 1)
    const limit = Math.max(1, Number(query.get('limit')) || defaultLimit)
    return {
        items: items.slice((page - 1) * limit, page * limit),
        pagination: { page, limit, totalItems: items.length, totalPages: Math.ceil(items.length / limit) },
    }
}

export function countBy(items, key, values) {
    const counts = Object.fromEntries(values.map(value => [value, 0]))
    items.forEach(item => { counts[item[key]] = (counts[item[key]] || 0) + 1 })
    return counts
}

export const contains = (text, keyword) =>
    String(text ?? '').toLocaleLowerCase().includes(String(keyword ?? '').trim().toLocaleLowerCase())
