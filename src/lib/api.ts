export type ApiError = {
  status: number
  message: string
  details?: unknown
}

export class ApiRequestError extends Error {
  status: number
  details?: unknown

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'ApiRequestError'
    this.status = error.status
    this.details = error.details
  }
}

const ACCESS_TOKEN_KEY = 'jotaay_access_token'
const REFRESH_TOKEN_KEY = 'jotaay_refresh_token'
export const AUTH_LOGOUT_EVENT = 'jotaay:auth-logout'

type TokenPair = {
  access: string
  refresh: string
}

type RefreshResponse = {
  access?: string
  refresh?: string
  access_token?: string
  refresh_token?: string
}

let refreshPromise: Promise<string | null> | null = null

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY)
  } catch {
    return null
  }
}

export function getRefreshToken(): string | null {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setTokens(tokens: TokenPair): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access)
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)
}

export function setAccessToken(access: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, access)
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

export function hasStoredSession(): boolean {
  return Boolean(getAccessToken() || getRefreshToken())
}

function notifyLogout(): void {
  clearTokens()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(AUTH_LOGOUT_EVENT))
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function pickMessage(data: unknown, status: number): string {
  if (typeof data === 'string' && data.trim()) return data
  if (isRecord(data)) {
    for (const key of ['detail', 'message', 'error', 'non_field_errors']) {
      const value = data[key]
      if (typeof value === 'string' && value.trim()) return value
      if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) return value[0]
    }
    // Field errors (e.g. { email: ["..."] })
    for (const value of Object.values(data)) {
      if (typeof value === 'string' && value.trim()) return value
      if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) return value[0]
    }
  }

  switch (status) {
    case 400:
      return 'La demande est invalide. Vérifiez les informations saisies.'
    case 401:
      return 'Votre session a expiré. Veuillez vous reconnecter.'
    case 403:
      return "Vous n'avez pas l'autorisation d'effectuer cette action."
    case 404:
      return 'La ressource demandée est introuvable.'
    case 409:
      return 'Cette action entre en conflit avec un élément existant.'
    case 429:
      return 'Trop de tentatives. Veuillez réessayer dans quelques instants.'
    default:
      if (status >= 500) return 'Le serveur rencontre un problème. Veuillez réessayer plus tard.'
      return 'Une erreur est survenue. Veuillez réessayer.'
  }
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) return null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }
  try {
    const text = await response.text()
    return text || null
  } catch {
    return null
  }
}

function buildHeaders(options: RequestInit, accessToken: string | null): Headers {
  const headers = new Headers(options.headers || undefined)
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  if (options.body !== undefined && !headers.has('Content-Type') && !isFormData) {
    headers.set('Content-Type', 'application/json')
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  if (accessToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }
  return headers
}

async function requestOnce<T>(path: string, options: RequestInit, accessToken: string | null): Promise<T> {
  const url = path.startsWith('http') ? path : path.startsWith('/') ? path : `/${path}`
  let response: Response
  try {
    response = await fetch(url, {
      ...options,
      headers: buildHeaders(options, accessToken),
    })
  } catch {
    throw new ApiRequestError({
      status: 0,
      message: 'Impossible de contacter le serveur. Vérifiez votre connexion internet.',
    })
  }

  const data = await parseResponseBody(response)
  if (!response.ok) {
    throw new ApiRequestError({
      status: response.status,
      message: pickMessage(data, response.status),
      details: data,
    })
  }

  return data as T
}

function extractAccessToken(data: unknown): string | null {
  if (!isRecord(data)) return null
  const token = data.access ?? data.access_token
  return typeof token === 'string' && token.trim() ? token : null
}

function extractRefreshToken(data: unknown): string | null {
  if (!isRecord(data)) return null
  const token = data.refresh ?? data.refresh_token
  return typeof token === 'string' && token.trim() ? token : null
}

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const refresh = getRefreshToken()
    if (!refresh) return null

    try {
      const data = await requestOnce<RefreshResponse>(
        '/api/auth/refresh',
        {
          method: 'POST',
          body: JSON.stringify({ refresh, refresh_token: refresh }),
        },
        null,
      )

      const nextAccess = extractAccessToken(data)
      if (!nextAccess) {
        notifyLogout()
        return null
      }

      const nextRefresh = extractRefreshToken(data)
      if (nextRefresh) {
        setTokens({ access: nextAccess, refresh: nextRefresh })
      } else {
        setAccessToken(nextAccess)
      }
      return nextAccess
    } catch {
      notifyLogout()
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

function shouldAttemptRefresh(path: string): boolean {
  // Avoid refreshing on auth endpoints to prevent loops.
  const normalized = path.toLowerCase()
  if (
    normalized.includes('/api/auth/login') ||
    normalized.includes('/api/auth/register') ||
    normalized.includes('/api/auth/refresh')
  ) {
    return false
  }
  return Boolean(getRefreshToken())
}

export type ApiFetchOptions = Omit<RequestInit, 'body'> & {
  body?: RequestInit['body'] | unknown
  skipAuth?: boolean
  retryOnUnauthorized?: boolean
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { skipAuth = false, retryOnUnauthorized = true, ...init } = options
  const method = (init.method || 'GET').toUpperCase()
  const hasJsonBody =
    init.body !== undefined &&
    init.body !== null &&
    typeof init.body !== 'string' &&
    !(typeof FormData !== 'undefined' && init.body instanceof FormData) &&
    !(typeof URLSearchParams !== 'undefined' && init.body instanceof URLSearchParams) &&
    !(typeof Blob !== 'undefined' && init.body instanceof Blob)

  const requestInit: RequestInit = {
    ...init,
    method,
    body: hasJsonBody ? JSON.stringify(init.body) : (init.body as RequestInit['body'] | undefined),
  }

  const accessToken = skipAuth ? null : getAccessToken()

  try {
    return await requestOnce<T>(path, requestInit, accessToken)
  } catch (error) {
    const isUnauthorized = error instanceof ApiRequestError && error.status === 401
    if (!isUnauthorized || !retryOnUnauthorized || skipAuth || !shouldAttemptRefresh(path)) {
      if (isUnauthorized && !skipAuth && !getRefreshToken()) {
        // No refresh token or refresh not possible: ensure stale tokens don't linger.
        clearTokens()
      }
      throw error
    }

    const nextAccess = await refreshAccessToken()
    if (!nextAccess) {
      throw new ApiRequestError({
        status: 401,
        message: 'Votre session a expiré. Veuillez vous reconnecter.',
      })
    }

    return await requestOnce<T>(path, requestInit, nextAccess)
  }
}

export function getErrorMessage(error: unknown, fallback = 'Une erreur est survenue.'): string {
  if (error instanceof ApiRequestError) return error.message
  if (error instanceof Error && error.message.trim()) return error.message
  return fallback
}
