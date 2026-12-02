import { fail } from '../db'
import { getMockUser } from './authHandler'

export function requireUser(message = 'Bạn chưa đăng nhập.') {
    return getMockUser() ?? fail(401, message)
}

export function requireAdmin() {
    const user = requireUser()
    if (String(user.role).toUpperCase() !== 'ADMIN') fail(403, 'Bạn không có quyền thực hiện chức năng này.')
    return user
}
