import { mockHandlers } from '../mocks'

const delay = (ms = 300) =>
  new Promise(resolve => setTimeout(resolve, ms))

export async function apiRequest(endpoint, options = {}) {
  await delay()

  const method = (options.method || 'GET').toUpperCase()

  const handler = mockHandlers[`${method} ${endpoint}`]

  if (!handler) {
    throw new Error(`Mock API not found: ${method} ${endpoint}`)
  }

  const body = options.body
    ? JSON.parse(options.body)
    : undefined

  return handler({
    body,
    headers: options.headers,
  })
}