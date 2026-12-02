import { db, fail, ok } from '../db'
import { requireAdmin } from './guards'

const ALLOWED_KEYS = ['home_banner', 'home_intro', 'home_banner_en', 'home_intro_en', 'home_cta', 'contact_info', 'site_info', 'about']

/** Cùng quy tắc với PageContentService::validateInfoFields (BE). */
function validateContactInfo(content) {
    let info = {}
    try {
        info = JSON.parse(content || '{}')
    } catch {
        fail(422, 'Dữ liệu không hợp lệ.', { content: 'Nội dung phải là JSON hợp lệ.' })
    }
    const errors = {}
    const phone = String(info.phone ?? '').trim()
    const email = String(info.email ?? '').trim()
    if (phone && !/^(\+84|0)[0-9 .]{8,13}$/.test(phone)) errors.phone = 'Số điện thoại không hợp lệ.'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Email không hợp lệ.'
    ;['address', 'hours'].forEach(key => {
        if (String(info[key] ?? '').length > 255) errors[key] = 'Tối đa 255 ký tự.'
    })
    if (Object.keys(errors).length) fail(422, 'Dữ liệu không hợp lệ.', errors)
}

/** /pages, /admin/pages, /admin/uploads/image */
export const contentHandler = {
    publicPages: ({ query }) => {
        const keys = (query.get('keys') || 'home_banner,home_intro,contact_info').split(',')
        const pages = {}
        keys.forEach(key => {
            const page = db.pages[key.trim()]
            if (page?.status === 'published') pages[key.trim()] = page
        })
        return ok({ pages })
    },

    adminPages: () => {
        requireAdmin()
        return ok({ pages: Object.fromEntries(ALLOWED_KEYS.map(key => [key, db.pages[key] ?? null])) })
    },

    savePage: ({ params, json }) => {
        requireAdmin()
        if (!ALLOWED_KEYS.includes(params.key)) fail(404, 'Khu vực nội dung không tồn tại.')
        const title = String(json.title ?? '').trim()
        if (!title) fail(422, 'Dữ liệu không hợp lệ.', { title: 'Vui lòng nhập tiêu đề.' })
        if (params.key === 'contact_info') validateContactInfo(json.content)
        db.pages[params.key] = {
            pageKey: params.key,
            title,
            content: String(json.content ?? ''),
            imagePath: json.image_path || null,
            metaTitle: json.meta_title || null,
            metaDescription: json.meta_description || null,
            status: json.status || 'published',
        }
        return ok({ page: db.pages[params.key] }, 'Đã lưu nội dung.')
    },

    uploadImage: ({ body }) => {
        requireAdmin()
        const file = body instanceof FormData ? body.get('image') : null
        if (!(file instanceof Blob)) fail(422, 'Vui lòng chọn ảnh.')
        // Mock mode: dùng URL tạm của trình duyệt thay cho Cloudinary.
        return ok({ url: URL.createObjectURL(file), publicId: `mock-${Date.now()}` }, 'Đã tải ảnh lên.')
    },
}
