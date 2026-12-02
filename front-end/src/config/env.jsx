const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api'
const apiMode = import.meta.env.VITE_API_MODE || 'real'

if (apiMode === 'real' && !apiBaseUrl) {
  throw new Error(
    'Missing VITE_API_BASE_URL in environment configuration',
  )
}

if (!['mock', 'real'].includes(apiMode)) {
  throw new Error(`Invalid VITE_API_MODE: ${apiMode}`)
}

export const env = {
  backendBaseUrl: (import.meta.env.VITE_ASSET_BASE_URL || (/^https?:\/\//i.test(apiBaseUrl) ? new URL(apiBaseUrl).origin : '')).replace(/\/+$/, ''),
  apiMode,
  apiBaseUrl: (apiBaseUrl || '').replace(/\/+$/, ''),
}