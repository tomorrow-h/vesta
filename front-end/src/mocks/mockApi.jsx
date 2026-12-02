import { productHandler } from './handlers/productHandler'
import { authHandler } from './handlers/authHandler'
import { faqHandler } from './handlers/faqHandler'
import { contentHandler } from './handlers/contentHandler'
import { newsHandler } from './handlers/newsHandler'
import { contactHandler } from './handlers/contactHandler'
import { reviewHandler } from './handlers/reviewHandler'

/**
 * Bảng route cho VITE_API_MODE=mock. `:param` khớp một đoạn URL.
 * Route cụ thể đặt trước route chung (VD /news/:newsId/comments trước /news/:slug).
 */
const routes = [
    ['GET', '/auth/me', ctx => authHandler.me(ctx)],
    ['POST', '/auth/login', ctx => authHandler.login(ctx)],
    ['POST', '/auth/logout', ctx => authHandler.logout(ctx)],
    // Giỏ hàng không thuộc phạm vi mock này: trả giỏ rỗng để header không báo lỗi.
    ['GET', '/cart', () => ({ success: true, message: 'OK', data: { cartId: 0, items: [], totalItems: 0, totalAmount: 0 } })],

    // Home / Contact
    ['GET', '/pages', contentHandler.publicPages],
    ['GET', '/admin/pages', contentHandler.adminPages],
    ['PUT', '/admin/pages/:key', contentHandler.savePage],
    ['POST', '/admin/uploads/image', contentHandler.uploadImage],
    ['POST', '/contact', contactHandler.submit],
    ['GET', '/admin/contacts', contactHandler.list],
    ['GET', '/admin/contacts/:id', contactHandler.detail],
    ['PATCH', '/admin/contacts/:id/status', contactHandler.status],
    ['POST', '/admin/contacts/:id/reply', contactHandler.reply],
    ['DELETE', '/admin/contacts/:id', contactHandler.remove],

    ['GET', '/faqs', faqHandler.publicList],
    ['POST', '/faqs', faqHandler.submitQuestion],
    ['GET', '/admin/faqs', faqHandler.adminList],
    ['POST', '/admin/faqs', faqHandler.save],
    ['GET', '/admin/faqs/:id', faqHandler.detail],
    ['PUT', '/admin/faqs/:id', faqHandler.save],
    ['DELETE', '/admin/faqs/:id', faqHandler.remove],

    // Products & reviews
    ['GET', '/products', productHandler.getAll],
    ['GET', '/products/:productId/reviews', reviewHandler.list],
    ['POST', '/products/:productId/reviews', reviewHandler.submit],
    ['GET', '/products/:id', productHandler.getById],
    ['GET', '/admin/products', productHandler.getAdminAll],
    ['GET', '/categories', productHandler.categories],
    ['GET', '/admin/categories', productHandler.categories],
    ['GET', '/admin/product-reviews', reviewHandler.adminList],
    ['PATCH', '/admin/product-reviews/:id/status', reviewHandler.status],
    ['DELETE', '/admin/product-reviews/:id', reviewHandler.remove],

    // News & comments
    ['GET', '/news', newsHandler.list],
    ['GET', '/news-categories', newsHandler.categories],
    ['GET', '/news/:newsId/comments', newsHandler.comments],
    ['POST', '/news/:newsId/comments', newsHandler.submitComment],
    ['GET', '/news/:slug', newsHandler.detail],
    ['GET', '/admin/news', newsHandler.adminList],
    ['POST', '/admin/news', newsHandler.save],
    ['GET', '/admin/news/:id', newsHandler.adminDetail],
    ['PUT', '/admin/news/:id', newsHandler.save],
    ['DELETE', '/admin/news/:id', newsHandler.remove],
    ['GET', '/admin/news-categories', newsHandler.adminCategories],
    ['POST', '/admin/news-categories', newsHandler.saveCategory],
    ['PUT', '/admin/news-categories/:id', newsHandler.saveCategory],
    ['DELETE', '/admin/news-categories/:id', newsHandler.removeCategory],
    ['GET', '/admin/comments', newsHandler.adminComments],
    ['PATCH', '/admin/comments/:id/status', newsHandler.commentStatus],
    ['DELETE', '/admin/comments/:id', newsHandler.removeComment],
].map(([method, pattern, handler]) => ({
    method,
    handler,
    names: [...pattern.matchAll(/:(\w+)/g)].map(match => match[1]),
    regex: new RegExp(`^${pattern.replace(/:(\w+)/g, '([^/]+)')}$`),
}))

const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms))

function parseJson(body) {
    if (typeof body !== 'string' || !body) return {}
    try {
        return JSON.parse(body)
    } catch {
        return {}
    }
}

export async function mockRequest(endpoint, options = {}) {
    const method = (options.method || 'GET').toUpperCase()
    const [pathname, search = ''] = endpoint.split('?')

    for (const route of routes) {
        if (route.method !== method) continue
        const match = route.regex.exec(pathname)
        if (!match) continue

        const params = Object.fromEntries(route.names.map((name, index) => [name, decodeURIComponent(match[index + 1])]))
        await delay()
        if (options.signal?.aborted) throw new DOMException('Aborted', 'AbortError')
        // Trả bản sao để component không sửa trực tiếp "database".
        const result = await route.handler({
            ...options,
            params,
            query: new URLSearchParams(search),
            json: parseJson(options.body),
        })
        return structuredClone(result)
    }

    throw new Error(`[Mock API] Không tìm thấy handler: ${method} ${pathname}`)
}
