import { API_ENDPOINTS } from '../config/api'
import { apiRequest } from './apiClient'

export const authService = {
  register(credentials) {
    return apiRequest(API_ENDPOINTS.AUTH.REGISTER, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    })
  },
  
  login(credentials) {
    return apiRequest(API_ENDPOINTS.AUTH.LOGIN, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    })
  },

  logout() {
    return apiRequest(API_ENDPOINTS.AUTH.LOGOUT, {
      method: 'POST',
    })
  },

  me() {
    return apiRequest(API_ENDPOINTS.AUTH.ME, {
      method: 'GET',
    })
  },
}