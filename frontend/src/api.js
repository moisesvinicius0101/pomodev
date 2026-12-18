export const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:8000' : '')
).replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status, retryAfter = null) {
    super(message)
    this.status = status
    this.retryAfter = retryAfter
  }
}

async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const token = localStorage.getItem('token')
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })

  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem('token')
      if (window.location.pathname !== '/login') window.location.replace('/login')
    }
    const retryAfterHeader = response.headers.get('Retry-After')
    const retryAfter = retryAfterHeader
      ? Number.parseInt(retryAfterHeader, 10)
      : (typeof data?.retry_after === 'number' ? data.retry_after : null)
    const message = typeof data === 'object' && data?.erro
      ? data.erro
      : 'Não foi possível conectar ao servidor.'
    throw new ApiError(message, response.status, Number.isFinite(retryAfter) ? retryAfter : null)
  }

  return data
}

const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
}

export default api