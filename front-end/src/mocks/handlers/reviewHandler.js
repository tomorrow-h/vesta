import { contains, countBy, db, fail, nextId, ok, paginate, sqlDate } from '../db'
import { getMockUser } from './authHandler'
import { requireAdmin, requireUser } from './guards'

const STATUSES = ['pending', 'approved', 'hidden', 'rejected']

function serialize(review) {
    const product = db.products.find(item => item.id === review.productId)
    const user = db.users.find(item => item.id === review.userId)
    return {
        ...review,
        name: review.name ?? user?.fullName ?? 'Người dùng',
        productName: product?.name ?? 'Sản phẩm đã xóa',
        productSlug: product?.slug ?? null,
        updatedAt: review.updatedAt ?? review.date,
    }
}

function publishedProductOrFail(id) {
    const product = db.products.find(item => item.id === Number(id))
    if (!product || product.status !== 'published') fail(404, 'Không tìm thấy sản phẩm.')
    return product
}

function summary(productId) {
    const approved = db.reviews.filter(item => item.productId === productId && item.status === 'approved')
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
    approved.forEach(item => { distribution[item.rating] += 1 })
    const total = approved.length
    const average = total ? Math.round(approved.reduce((sum, item) => sum + item.rating, 0) / total * 10) / 10 : 0
    return { average, total, distribution }
}

export const reviewHandler = {
    list: ({ params, query }) => {
        const product = publishedProductOrFail(params.productId)
        const user = getMockUser()
        const approved = db.reviews
            .filter(item => item.productId === product.id && item.status === 'approved')
            .sort((a, b) => b.date.localeCompare(a.date))
            .map(serialize)
        const mine = user ? db.reviews.find(item => item.productId === product.id && item.userId === user.id) : null
        const page = paginate(approved, query)
        return ok({ ...page, summary: summary(product.id), myReview: mine ? serialize(mine) : null })
    },

    submit: ({ params, json }) => {
        const user = requireUser('Vui lòng đăng nhập để đánh giá sản phẩm.')
        const product = publishedProductOrFail(params.productId)
        const rating = Number(json.rating)
        const content = String(json.content ?? '').trim()
        const errors = {}
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Vui lòng chọn từ 1 đến 5 sao.'
        if (!content || content.length > 2000) errors.content = 'Nội dung đánh giá phải từ 1 đến 2000 ký tự.'
        if (Object.keys(errors).length) fail(422, 'Dữ liệu không hợp lệ.', errors)

        const existing = db.reviews.find(item => item.productId === product.id && item.userId === user.id)
        if (existing) {
            Object.assign(existing, { rating, content, updatedAt: sqlDate() })
            if (existing.status !== 'hidden' && existing.status !== 'rejected') {
                existing.status = 'approved'
            }
            return ok({ id: existing.id }, 'Đã cập nhật đánh giá.')
        }
        const review = {
            id: nextId(db.reviews), productId: product.id, userId: user.id, name: user.fullName,
            rating, content, status: 'approved', date: sqlDate(),
        }
        db.reviews.push(review)
        return ok({ id: review.id }, 'Cảm ơn bạn! Đánh giá đã được đăng.')
    },

    adminList: ({ query }) => {
        requireAdmin()
        const status = query.get('status')
        const rating = Number(query.get('rating')) || 0
        const search = query.get('search') || ''
        const items = db.reviews
            .map(serialize)
            .filter(item => !status || item.status === status)
            .filter(item => !rating || item.rating === rating)
            .filter(item => contains(`${item.content} ${item.name} ${item.productName}`, search))
            .sort((a, b) => b.date.localeCompare(a.date))
        return ok({ ...paginate(items, query), counts: countBy(db.reviews, 'status', STATUSES) })
    },

    status: ({ params, json }) => {
        requireAdmin()
        const review = db.reviews.find(item => item.id === Number(params.id)) ?? fail(404, 'Không tìm thấy đánh giá.')
        if (!STATUSES.includes(json.status)) fail(422, 'Trạng thái không hợp lệ.')
        review.status = json.status
        return ok({}, 'Đã cập nhật đánh giá.')
    },

    remove: ({ params }) => {
        requireAdmin()
        const id = Number(params.id)
        if (!db.reviews.some(item => item.id === id)) fail(404, 'Không tìm thấy đánh giá.')
        db.reviews = db.reviews.filter(item => item.id !== id)
        return ok({}, 'Đã xóa đánh giá.')
    },
}
