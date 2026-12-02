import { env } from '../config/env'
import { mockRequest } from '../mocks/mockApi'

export async function apiRequest(
  endpoint,
  { headers, ...options } = {},
) {
  if (env.apiMode === 'mock') {
    return mockRequest(endpoint, options)
  }

  const response = await fetch(
    `${env.apiBaseUrl}${endpoint}`,
    {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...headers,
      },
    },
  )

  const contentType = response.headers.get('content-type') || ''

  const data = contentType.includes('application/json')
    ? await response.json()
    : null

  if (!response.ok) {
    const error = new Error(
      data?.message || `Request failed: ${response.status}`,
    )

    error.status = response.status
    error.data = data

    throw error
  }

  return data
}