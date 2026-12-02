import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'
import { authService } from '../services/authService'

/** @type {import('react').Context<import('./auth-types').AuthContextValue | null>} */
const AuthContext = createContext(null)

function getUser(response) {
  return response?.data?.user ?? null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadUser() {
      try {
        const response = await authService.me()

        if (active) {
          setUser(getUser(response))
        }
      } catch {
        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  async function login(credentials) {
    const response = await authService.login(credentials)
    const currentUser = getUser(response)

    if (!currentUser) {
      throw new Error('API chưa trả về thông tin người dùng hợp lệ')
    }

    setUser(currentUser)
    return currentUser
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      setUser(null)
    }
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider',
    )
  }

  return context
}
