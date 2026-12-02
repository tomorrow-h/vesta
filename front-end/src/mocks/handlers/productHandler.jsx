import { contains, db, fail, ok } from '../db'

function filterProducts({ query, publicOnly }) {
    const keyword = query.get('keyword') || query.get('search') || ''
    const categoryId = query.get('categoryId') || query.get('category_id')
    const status = query.get('status')
    return db.products
        .filter(product => !publicOnly || product.status === 'published')
        .filter(product => !categoryId || String(product.categoryId) === String(categoryId))
        .filter(product => !status || product.status === status.toLowerCase())
        .filter(product => contains(`${product.name} ${product.sku}`, keyword))
        .sort((a, b) => b.id - a.id)
}

/** Response giống ProductController (snake_case pagination). */
function listResponse(items, query) {
    const page = Math.max(1, Number(query.get('page')) || 1)
    const limit = Math.max(1, Number(query.get('limit')) || 12)
    const totalPages = Math.ceil(items.length / limit)
    return ok({
        products: items.slice((page - 1) * limit, page * limit),
        pagination: {
            current_page: page, per_page: limit, total: items.length, total_pages: totalPages,
            has_next_page: page < totalPages, has_previous_page: page > 1,
        },
        categoryCounts: db.categories.map(category => ({
            categoryId: category.id,
            total: db.products.filter(p => p.categoryId === category.id && p.status === 'published').length,
        })),
    }, 'Lấy danh sách sản phẩm thành công.')
}

export const productHandler = {
    getAll: ({ query }) => listResponse(filterProducts({ query, publicOnly: true }), query),
    getAdminAll: ({ query }) => listResponse(filterProducts({ query, publicOnly: false }), query),

    getById: ({ params }) => {
        const product = db.products.find(item => item.id === Number(params.id))
        if (!product || product.status !== 'published') fail(404, 'Không tìm thấy sản phẩm.')
        return ok({ product, images: [], specifications: [] }, 'Lấy thông tin sản phẩm thành công.')
    },

    categories: () => ok({
        categories: db.categories,
        pagination: { current_page: 1, per_page: db.categories.length, total: db.categories.length, total_pages: 1 },
    }),
}
