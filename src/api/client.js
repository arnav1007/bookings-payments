// One small wrapper around fetch() that the whole app uses.
// Why: base URL, JSON parsing and error handling live in ONE place —
// if the API changes, you only touch this file.

// VITE_API_BASE lets us point at a different server (used for testing).
// Normally it's undefined, so the real MockAPI URL is used.
const BASE_URL = import.meta.env.VITE_API_BASE || 'https://6a54c25de49d9eb2cc551b80.mockapi.io'

// Our own error type so the UI can show a clean message
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status // HTTP status code (0 means network problem)
  }
}

async function request(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(BASE_URL + path, {
      method,
      // only send JSON headers/body when there is a body to send
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    // fetch itself blew up = no internet / server unreachable
    throw new ApiError('Network error — please check your connection', 0)
  }

  // server answered but with an error code (404, 500...)
  if (!res.ok) throw new ApiError(`Request failed (${res.status})`, res.status)

  // 204 means "success, no content" — nothing to parse
  return res.status === 204 ? null : res.json()
}

// the four verbs the app uses, e.g. api.get('/Bookings')
export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
}
