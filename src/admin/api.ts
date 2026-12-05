export type Row = { id: number; label: string; [key: string]: any }
export type User = { username: string; name: string; business: string[]; permissions: Record<string, string[]> }

export class ApiError extends Error {
  fields: Record<string, string>
  constructor(message: string, fields: Record<string, string> = {}) { super(message); this.fields = fields }
}

const csrf = () => document.cookie.match(/(?:^|; )csrftoken=([^;]+)/)?.[1] ?? ''

export async function api<T>(path: string, method = 'GET', body?: FormData | object): Promise<T> {
  const headers: Record<string, string> = {}
  if (method !== 'GET') headers['X-CSRFToken'] = csrf()
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const response = await fetch(`/api/admin/${path}`, { method, headers, body: body instanceof FormData ? body : body && JSON.stringify(body) })
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) throw new ApiError(data?.error ?? `Le serveur a répondu par une erreur (${response.status}).`, data?.fields)
  return data as T
}
