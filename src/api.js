import {API_URL} from './config'

const BASE = API_URL.replace(/\/$/, '')
const JSON_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

export class ApiError extends Error {
  constructor(status, message, payload = null, serverMessage = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
    // The user-facing message is deliberately friendly for some statuses, so
    // the raw server text is kept here for debugging and for callers that need
    // the precise reason (for example the payments overpayment explanation).
    this.serverMessage = serverMessage ?? message
  }
}

/** Statuses whose server wording is replaced by a single friendly message. */
const FRIENDLY_STATUS = {
  403: "You don't have permission to do that.",
}

const readCookie = (name) => {
  if (typeof document === 'undefined') return null
  const prefix = `${name}=`
  const part = document.cookie.split('; ').find((cookie) => cookie.startsWith(prefix))
  return part ? decodeURIComponent(part.slice(prefix.length)) : null
}

const isFormData = (body) => typeof FormData !== 'undefined' && body instanceof FormData

const apiPath = (path) => {
  if (path.startsWith('/api/') || path.startsWith('/sanctum/')) return path
  return `/api${path.startsWith('/') ? path : `/${path}`}`
}

export const resourceData = (payload) => (payload && payload.data !== undefined ? payload.data : payload)

export function createApiClient(onUnauthorized = () => {}) {
  let csrfRequest = null

  async function refreshCsrf() {
    if (csrfRequest) return csrfRequest

    csrfRequest = fetch(`${BASE}/sanctum/csrf-cookie`, {
      method: 'GET',
      credentials: 'include',
      headers: {Accept: 'application/json'},
    })
      .then((response) => {
        if (!response.ok) {
          throw new ApiError(response.status, 'Unable to start a secure session.')
        }
        return readCookie('XSRF-TOKEN')
      })
      .finally(() => {
        csrfRequest = null
      })

    return csrfRequest
  }

  async function request(path, {method = 'GET', body, headers = {}, skipAuthRedirect = false, csrf = true} = {}) {
    const verb = method.toUpperCase()
    const requestHeaders = {Accept: 'application/json', ...headers}
    const formBody = isFormData(body)

    if (body !== undefined && !formBody) {
      requestHeaders['Content-Type'] = 'application/json'
    }

    if (csrf && JSON_METHODS.has(verb)) {
      try {
        let token = readCookie('XSRF-TOKEN')
        if (!token) token = await refreshCsrf()
        if (token) requestHeaders['X-XSRF-TOKEN'] = token
      } catch {
        // Continue without a CSRF token; the server returns 419 and the caller
        // shows the session-expired message instead of failing silently.
      }
    }

    let response

    try {
      response = await fetch(`${BASE}${apiPath(path)}`, {
        method: verb,
        credentials: 'include',
        headers: requestHeaders,
        body: body === undefined ? undefined : formBody ? body : JSON.stringify(body),
      })
    } catch {
      throw new ApiError(0, 'Network error. Please check that the API is running.')
    }

    if (!response.ok) {
      let payload = null
      const contentType = response.headers.get('content-type') || ''

      if (contentType.includes('application/json')) {
        payload = await response.json().catch(() => null)
      }

      const serverMessage =
        payload?.message ||
        (response.status === 419
          ? 'Your session expired. Please sign in again.'
          : `Request failed (${response.status}).`)

      const message = FRIENDLY_STATUS[response.status] || serverMessage

      if ([401, 419].includes(response.status) && !skipAuthRedirect) {
        onUnauthorized(message)
      }

      throw new ApiError(response.status, message, payload, serverMessage)
    }

    if (response.status === 204) return null

    const contentType = response.headers.get('content-type') || ''
    return contentType.includes('application/json') ? response.json() : response.text()
  }

  async function getBlob(path, accept = 'image/*') {
    const response = await fetch(`${BASE}${apiPath(path)}`, {
      credentials: 'include',
      headers: {Accept: accept},
    })

    if (!response.ok) {
      if ([401, 419].includes(response.status)) {
        onUnauthorized('Your session expired. Please sign in again.')
      }
      throw new ApiError(response.status, 'Unable to load the file.')
    }

    return response.blob()
  }

  /**
   * Fetches a private file through the session and hands it to the browser as
   * a download. Files are never publicly served, so a plain href cannot be
   * used for them.
   */
  async function download(path, filename = 'download') {
    const blob = await getBlob(path, '*/*')
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = filename
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()

    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return {
    request,
    get: (path, options) => request(path, {...options, method: 'GET'}),
    post: (path, body, options) => request(path, {...options, method: 'POST', body}),
    put: (path, body, options) => request(path, {...options, method: 'PUT', body}),
    patch: (path, body, options) => request(path, {...options, method: 'PATCH', body}),
    delete: (path, options) => request(path, {...options, method: 'DELETE'}),
    refreshCsrf,
    getBlob,
    download,
    async login(email, password) {
      await refreshCsrf()
      const payload = await request('/api/login', {
        method: 'POST',
        body: {email, password},
        skipAuthRedirect: true,
      })
      await refreshCsrf()
      return payload
    },
    async logout() {
      await refreshCsrf().catch(() => {})
      await request('/api/logout', {
        method: 'POST',
        skipAuthRedirect: true,
      })
    },
    async me() {
      const payload = await request('/api/me', {skipAuthRedirect: true})
      return resourceData(payload)
    },
  }
}
