const accounts = [
  {
    id: 1,
    email: 'admin@vesta.vn',
    password: 'admin123',
    fullName: 'Demo Admin',
    role: 'ADMIN',
  },
  {
    id: 2,
    email: 'user@vesta.vn',
    password: 'user123',
    fullName: 'Demo Customer',
    role: 'CUSTOMER',
  },
]

const SESSION_KEY = 'vesta.mockAccountId'

function publicUser(account) {
  const { password, ...user } = account
  return user
}

/** Tài khoản đang đăng nhập trong mock mode (hoặc null). */
export function getMockUser() {
  const id = Number(sessionStorage.getItem(SESSION_KEY))
  const account = accounts.find(user => user.id === id)
  return account ? publicUser(account) : null
}

export const authHandler = {
  login({ body }) {
    const credentials = JSON.parse(body || '{}')
    const account = accounts.find(
      user =>
        user.email === String(credentials.email || '').trim().toLowerCase() &&
        user.password === credentials.password,
    )

    if (!account) {
      throw new Error('Email hoặc mật khẩu không đúng.')
    }

    sessionStorage.setItem(SESSION_KEY, String(account.id))

    return { success: true, data: { user: publicUser(account) } }
  },

  me() {
    const id = Number(sessionStorage.getItem(SESSION_KEY))
    const account = accounts.find(user => user.id === id)

    if (!account) {
      throw new Error('Chưa đăng nhập.')
    }

    return { success: true, data: { user: publicUser(account) } }
  },

  logout() {
    sessionStorage.removeItem(SESSION_KEY)
    return { success: true }
  },
}
