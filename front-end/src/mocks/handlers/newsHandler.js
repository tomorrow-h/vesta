import { contains, db, fail, nextId, ok, paginate, sqlDate } from '../db'
import { requireAdmin, requireUser } from './guards'
import { getMockUser } from './authHandler'

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const isLive = post => post.status === 'published' && post.publishedAt && post.publishedAt <= sqlDate()

function serializeComment(comment) {
    const post = db.news.find(item => item.id === comment.postId)
    const user = db.users.find(item => item.id === comment.userId) ?? getMockUser()
    return {
        id: comment.id,
        postId: comment.postId,
        postTitle: post?.title ?? 'Bài viết đã xóa',
        postSlug: post?.slug ?? null,
        name: comment.name ?? user?.fullName ?? 'Người dùng',
        content: comment.content,
        status: comment.status,
        date: comment.date,
    }
}

function livePostOrFail(id) {
    const post = db.news.find(item => item.id === Number(id))
    if (!post || !isLive(post)) fail(404, 'Không tìm thấy bài viết.')
    return post
}

export const newsHandler = {
    list: ({ query }) => {
        const category = query.get('category_id')
        const items = db.news.filter(post => isLive(post)
            && (!category || String(post.categoryId) === category)
            && contains(`${post.title} ${post.summary ?? ''}`, query.get('search')))
            .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.id - a.id)
        return ok(['page', 'limit', 'search', 'category_id'].some(key => query.has(key))
            ? paginate(items, query, 6)
            : { items })
    },

    detail: ({ params }) => {
        const post = db.news.find(item => item.slug === params.slug)
        if (!post || !isLive(post)) fail(404, 'Không tìm thấy bài viết.')
        return ok({ item: post })
    },

    categories: () => ok({ items: db.newsCategories.filter(item => item.status === 'active') }),

    comments: ({ params, query }) => {
        livePostOrFail(params.newsId)
        const items = db.comments
            .filter(item => item.postId === Number(params.newsId) && item.status === 'approved')
            .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
            .map(serializeComment)
        return ok(paginate(items, query))
    },

    submitComment: ({ params, json }) => {
        const user = requireUser('Vui lòng đăng nhập để bình luận.')
        livePostOrFail(params.newsId)
        const content = String(json.content ?? '').trim()
        if (!content || content.length > 3000) fail(422, 'Bình luận phải từ 1 đến 3000 ký tự.')
        const comment = {
            id: nextId(db.comments), postId: Number(params.newsId), userId: user.id,
            name: user.fullName, content, status: 'approved', date: sqlDate(),
        }
        db.comments.push(comment)
        return ok({ id: comment.id }, 'Bình luận đã được đăng.')
    },

    // ---------- admin ----------
    adminList: () => {
        requireAdmin()
        return ok({ items: db.news })
    },

    adminDetail: ({ params }) => {
        requireAdmin()
        const post = db.news.find(item => item.id === Number(params.id))
        if (!post) fail(404, 'Không tìm thấy bài viết.')
        return ok({ item: post })
    },

    save: ({ params, json }) => {
        requireAdmin()
        const id = params.id ? Number(params.id) : null
        const existing = id ? db.news.find(item => item.id === id) : null
        if (id && !existing) fail(404, 'Không tìm thấy bài viết.')
        const title = String(json.title ?? '').trim()
        const slug = String(json.slug ?? '').trim()
        const content = String(json.content ?? '').trim()
        if (!title || !content || !SLUG.test(slug)) fail(422, 'Tiêu đề, slug, nội dung hoặc trạng thái không hợp lệ.')
        if (db.news.some(item => item.slug === slug && item.id !== id)) fail(409, 'Slug đã được sử dụng.')
        const status = json.status || 'draft'
        const post = {
            ...(existing ?? { id: nextId(db.news), createdAt: sqlDate() }),
            title, slug, content,
            categoryId: json.categoryId ? Number(json.categoryId) : null,
            summary: json.summary || null,
            thumbnailImage: json.thumbnailImage || null,
            metaTitle: json.metaTitle || null,
            metaDescription: json.metaDescription || null,
            status,
        }
        post.publishedAt = status === 'published' ? (existing?.publishedAt ?? sqlDate()) : null
        if (existing) Object.assign(existing, post)
        else db.news.push(post)
        return ok({ id: post.id }, 'Đã lưu bài viết.')
    },

    remove: ({ params }) => {
        requireAdmin()
        const id = Number(params.id)
        if (!db.news.some(item => item.id === id)) fail(404, 'Không tìm thấy bài viết.')
        db.news = db.news.filter(item => item.id !== id)
        db.comments = db.comments.filter(item => item.postId !== id)
        return ok({}, 'Đã xóa bài viết.')
    },

    adminCategories: () => {
        requireAdmin()
        return ok({ items: db.newsCategories })
    },

    saveCategory: ({ params, json }) => {
        requireAdmin()
        const id = params.id ? Number(params.id) : null
        const existing = id ? db.newsCategories.find(item => item.id === id) : null
        if (id && !existing) fail(404, 'Danh mục không tồn tại.')
        const name = String(json.name ?? '').trim()
        const slug = String(json.slug ?? '').trim()
        if (!name || !SLUG.test(slug)) fail(422, 'Tên, slug hoặc trạng thái không hợp lệ.')
        if (db.newsCategories.some(item => item.slug === slug && item.id !== id)) fail(409, 'Slug đã được sử dụng.')
        const category = {
            ...(existing ?? { id: nextId(db.newsCategories) }),
            name, slug,
            description: json.description || null,
            sortOrder: Number(json.sortOrder) || 0,
            status: json.status || 'active',
        }
        if (existing) Object.assign(existing, category)
        else db.newsCategories.push(category)
        return ok({ id: category.id }, 'Đã lưu danh mục.')
    },

    removeCategory: ({ params }) => {
        requireAdmin()
        const id = Number(params.id)
        if (!db.newsCategories.some(item => item.id === id)) fail(404, 'Danh mục không tồn tại.')
        db.newsCategories = db.newsCategories.filter(item => item.id !== id)
        db.news.forEach(post => { if (post.categoryId === id) post.categoryId = null })
        return ok({}, 'Đã xóa danh mục.')
    },

    adminComments: () => {
        requireAdmin()
        return ok({ items: [...db.comments].sort((a, b) => b.date.localeCompare(a.date)).map(serializeComment) })
    },

    commentStatus: ({ params, json }) => {
        requireAdmin()
        const comment = db.comments.find(item => item.id === Number(params.id))
        if (!comment) fail(404, 'Không tìm thấy bình luận.')
        if (!['pending', 'approved', 'hidden', 'rejected'].includes(json.status)) fail(422, 'Trạng thái không hợp lệ.')
        comment.status = json.status
        return ok({}, 'Đã cập nhật bình luận.')
    },

    removeComment: ({ params }) => {
        requireAdmin()
        const id = Number(params.id)
        if (!db.comments.some(item => item.id === id)) fail(404, 'Không tìm thấy bình luận.')
        db.comments = db.comments.filter(item => item.id !== id)
        return ok({}, 'Đã xóa bình luận.')
    },
}
