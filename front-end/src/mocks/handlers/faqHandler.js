import { contains, db, fail, nextId, ok, sqlDate } from '../db'
import { requireAdmin, requireUser } from './guards'

const categories = ['product', 'order', 'shipping', 'warranty']
const statuses = ['active', 'inactive']

function findFaq(id) {
    return db.faqs.find(faq => faq.id === Number(id)) ?? fail(404, 'Không tìm thấy câu hỏi.')
}

function list(query, status) {
    const category = query.get('category')
    const search = query.get('search') ?? ''
    return ok({
        faqs: db.faqs
            .filter(faq => !status || faq.status === status)
            .filter(faq => !category || faq.category === category)
            .filter(faq => contains(faq.question, search) || contains(faq.answer, search))
            .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    })
}

export const faqHandler = {
    publicList: ({ query }) => list(query, 'active'),

    submitQuestion: ({ json }) => {
        const user = requireUser()
        const category = json.category ?? 'product'
        const question = String(json.question ?? '').trim()
        if (!categories.includes(category) || !question || question.length > 500) {
            fail(422, 'Dữ liệu FAQ không hợp lệ.')
        }
        const id = nextId(db.faqs)
        db.faqs.push({ id, category, question, answer: '', sortOrder: 0, status: 'inactive', createdBy: user.id })
        return ok({ id })
    },

    adminList: ({ query }) => {
        requireAdmin()
        return list(query, query.get('status'))
    },

    detail: ({ params }) => {
        requireAdmin()
        return ok({ faq: findFaq(params.id) })
    },

    save: ({ params, json }) => {
        const admin = requireAdmin()
        const current = params.id ? findFaq(params.id) : null
        const category = json.category ?? current?.category ?? 'product'
        const status = json.status ?? current?.status ?? 'active'
        const question = String(json.question ?? current?.question ?? '').trim()
        const answer = String(json.answer ?? current?.answer ?? '').trim()
        const sortOrder = Number(json.sort_order ?? json.sortOrder ?? current?.sortOrder ?? 0)
        if (!categories.includes(category) || !statuses.includes(status) ||
            !question || question.length > 500 || !answer || answer.length > 5000 ||
            !Number.isInteger(sortOrder) || sortOrder < 0) {
            fail(422, 'Dữ liệu FAQ không hợp lệ.')
        }

        const fields = { category, status, question, answer, sortOrder, updatedAt: sqlDate(), updatedBy: admin.id }
        if (current) {
            Object.assign(current, fields)
            return ok({ faq: current })
        }

        const faq = { ...fields, id: nextId(db.faqs), createdAt: fields.updatedAt, createdBy: admin.id }
        db.faqs.push(faq)
        return ok({ faq })
    },

    remove: ({ params }) => {
        requireAdmin()
        const faq = findFaq(params.id)
        db.faqs.splice(db.faqs.indexOf(faq), 1)
        return ok()
    },
}
