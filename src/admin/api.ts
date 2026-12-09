export type Row = { id: number | string; label: string; [key: string]: any }
export type User = { username?: string; name?: string; fullName?: string; email?: string; isStaff?: boolean; [k: string]: any }

export class ApiError extends Error {
  fields: Record<string, string>
  constructor(message: string, fields: Record<string, string> = {}) { super(message); this.fields = fields }
}

const TOKENS_KEY = "jotaay-admin-tokens"

type Tokens = { access: string; refresh: string }
export const tokens = {
  get(): Tokens | null {
    try { const raw = localStorage.getItem(TOKENS_KEY); return raw ? JSON.parse(raw) as Tokens : null } catch { return null }
  },
  set(value: Tokens | null) {
    if (!value) localStorage.removeItem(TOKENS_KEY)
    else localStorage.setItem(TOKENS_KEY, JSON.stringify(value))
  },
}

async function refreshAccess(): Promise<string | null> {
  const t = tokens.get()
  if (!t?.refresh) return null
  const res = await fetch('/api/v1/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: t.refresh }) })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.accessToken) { tokens.set(null); return null }
  const next = { access: data.accessToken, refresh: data.refreshToken || t.refresh }
  tokens.set(next)
  return next.access
}

export async function api<T>(path: string, method = 'GET', body?: FormData | object, retry = true): Promise<T> {
  const headers: Record<string, string> = {}
  const t = tokens.get()
  if (t?.access) headers['Authorization'] = `Bearer ${t.access}`
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const clean = path.replace(/^\//, '')
  const response = await fetch(`/api/v1/${clean}`, { method, headers, body: body instanceof FormData ? body : body && JSON.stringify(body) })
  if (response.status === 401 && retry && tokens.get()?.refresh) {
    const access = await refreshAccess()
    if (access) return api<T>(path, method, body, false)
  }
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const msg = data?.error ?? data?.message ?? data?.detail ?? `Le serveur a répondu par une erreur (${response.status}).`
    const fields = data?.fields ?? data?.details ?? {}
    throw new ApiError(msg, fields)
  }
  return (data ?? ({} as T)) as T
}

export async function adminLogin(email: string, password: string) {
  const data = await api<{ accessToken: string; refreshToken: string; user: any }>('admin/login', 'POST', { email, password })
  tokens.set({ access: data.accessToken, refresh: data.refreshToken })
  return data
}

export async function adminLogout() {
  const t = tokens.get()
  try { if (t?.refresh) await api('auth/logout', 'POST', { refreshToken: t.refresh }) } catch {}
  tokens.set(null)
}

export async function getSession() {
  const t = tokens.get()
  if (!t?.access) return { user: null as User | null }
  try {
    const me = await api<any>('me')
    if (!me?.isStaff) return { user: null as User | null }
    return { user: { ...me, name: me.fullName || me.email, username: me.email } as User }
  } catch {
    return { user: null as User | null }
  }
}
