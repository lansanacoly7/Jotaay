export type Row = { id: string; label: string; [key: string]: any }
export type User = { id: string; email: string; name: string }

export class ApiError extends Error {
  fields: Record<string, string>
  status: number
  constructor(message: string, fields: Record<string, string> = {}, status = 0) { super(message); this.fields = fields; this.status = status }
}

const TOKEN = 'jotaay-admin-token'
export const token = {
  get: () => localStorage.getItem(TOKEN),
  set: (value: string) => localStorage.setItem(TOKEN, value),
  clear: () => localStorage.removeItem(TOKEN),
}

/** Appelle /api/v1/admin/<path> avec le jeton du compte connecté. */
export async function api<T>(path: string, method = 'GET', body?: FormData | object): Promise<T> {
  const headers: Record<string, string> = {}
  const jwt = token.get()
  if (jwt) headers.Authorization = `Bearer ${jwt}`
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const response = await fetch(`/api/v1/admin/${path}`, { method, headers, body: body instanceof FormData ? body : body && JSON.stringify(body) })
  const data = response.status === 204 ? {} : await response.json().catch(() => null)
  if (!response.ok || data === null) {
    const fields: Record<string, string> = {}
    for (const [name, value] of Object.entries<any>(data?.details ?? {})) fields[name] = Array.isArray(value) ? value.join(' ') : String(value)
    throw new ApiError(data?.message ?? `Le serveur a répondu par une erreur (${response.status}).`, fields, response.status)
  }
  return data as T
}
