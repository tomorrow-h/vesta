import { apiRequest as realRequest } from './client'
import { apiRequest as mockRequest } from './mockClient'

const useMock = import.meta.env.VITE_API_MODE === 'mock'

export const apiRequest = useMock
  ? mockRequest
  : realRequest