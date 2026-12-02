import { contains, countBy, db, fail, nextId, ok, paginate, sqlDate } from '../db'
import { requireAdmin } from './guards'

const STATUSES = ['unread', 'read', 'replied', 'archived']
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function findOrFail(id) {
    return db.contacts.find(item => item.id === Number(id)) ?? fail(404, 'Không tìm thấy liên hệ.')
}

export const contactHandler = {
    submit: ({ json }) => {
        const data = {
            fullName: String(json.full_name ?? json.fullName ?? '').trim(),
            email: String(json.email ?? '').trim(),
            phone: String(json.phone ?? '').trim() || null,
            subject: String(json.subject ?? '').trim(),
            message: String(json.message ?? '').trim(),
        }
        const errors = {}
        if (!data.fullName) errors.full_name = 'Vui lòng nhập họ tên.'
        if (!EMAIL.test(data.email)) errors.email = 'Email không hợp lệ.'
        if (!data.subject) errors.subject = 'Vui lòng nhập chủ đề.'
        if (!data.message) errors.message = 'Vui lòng nhập nội dung.'
        if (Object.keys(errors).length) fail(422, 'Dữ liệu không hợp lệ.', errors)
        const contact = {
            id: nextId(db.contacts), ...data, status: 'unread', adminReply: null,
            repliedBy: null, repliedAt: null, createdAt: sqlDate(), updatedAt: sqlDate(),
        }
        db.contacts.unshift(contact)
        return ok({ id: contact.id }, 'Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm nhất.')
    },

    list: ({ query }) => {
        requireAdmin()
        const status = query.get('status')
        const search = query.get('search') || ''
        const items = db.contacts
            .filter(item => !status || item.status === status)
            .filter(item => contains(`${item.fullName} ${item.email} ${item.subject}`, search))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        return ok({ ...paginate(items, query), counts: countBy(db.contacts, 'status', STATUSES) }, 'Lấy danh sách liên hệ thành công.')
    },

    detail: ({ params }) => {
        requireAdmin()
        const contact = findOrFail(params.id)
        if (contact.status === 'unread') contact.status = 'read'
        return ok(contact, 'Lấy chi tiết liên hệ thành công.')
    },

    status: ({ params, json }) => {
        requireAdmin()
        const contact = findOrFail(params.id)
        if (!STATUSES.includes(json.status)) fail(422, 'Trạng thái phải là unread, read, replied hoặc archived.')
        contact.status = json.status
        contact.updatedAt = sqlDate()
        return ok({}, 'Cập nhật trạng thái thành công.')
    },

    reply: ({ params, json }) => {
        const admin = requireAdmin()
        const contact = findOrFail(params.id)
        const reply = String(json.admin_reply ?? '').trim()
        if (!reply) fail(422, 'Vui lòng nhập nội dung phản hồi.')
        Object.assign(contact, {
            adminReply: reply, repliedBy: admin.id, repliedAt: sqlDate(), status: 'replied', updatedAt: sqlDate(),
        })
        return ok({}, 'Đã lưu phản hồi.')
    },

    remove: ({ params }) => {
        requireAdmin()
        findOrFail(params.id)
        db.contacts = db.contacts.filter(item => item.id !== Number(params.id))
        return ok({}, 'Đã xóa liên hệ.')
    },
}
