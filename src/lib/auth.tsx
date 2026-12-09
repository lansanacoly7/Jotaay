import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { apiFetch, AUTH_LOGOUT_EVENT, clearTokens, getErrorMessage, hasStoredSession, setTokens } from './api'

export type AuthUser = {
  id: number | string
  email: string
  fullName?: string
  phone?: string | null
  city?: string | null
  avatarUrl?: string | null
  coins?: number
  hasPass?: boolean
  isStaff?: boolean
  subscription?: unknown
  preferences?: unknown
  [key: string]: unknown
}

type LoginPayload = { email: string; password: string }
export type RegisterPayload = { email: string; password: string; fullName?: string; phone?: string }

type AuthResponse = {
  accessToken?: string
  refreshToken?: string
  access?: string
  refresh?: string
  user?: AuthUser
  [key: string]: unknown
}

export type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  authError: string | null
  login: (email: string, password: string) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => Promise<void>
  refreshUser: () => Promise<AuthUser | null>
  clearAuthError: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function extractTokens(data: unknown): { access: string; refresh: string } | null {
  if (!isRecord(data)) return null
  const access = (typeof data.accessToken === 'string' && data.accessToken) || (typeof data.access === 'string' && data.access) || (typeof data.access_token === 'string' && data.access_token) || null
  const refresh = (typeof data.refreshToken === 'string' && data.refreshToken) || (typeof data.refresh === 'string' && data.refresh) || (typeof data.refresh_token === 'string' && data.refresh_token) || null
  if (access && refresh) return { access, refresh }
  return null
}

function extractUser(data: unknown): AuthUser | null {
  if (!isRecord(data)) return null
  if (isRecord(data.user)) return data.user as AuthUser
  if ('email' in data && ('id' in data || 'fullName' in data)) return data as AuthUser
  return null
}

export function getUserDisplayName(user: AuthUser | null): string {
  if (!user) return ''
  const full = typeof user.fullName === 'string' ? user.fullName.trim() : ''
  if (full) return full
  const display = typeof (user as any).display_name === 'string' ? (user as any).display_name.trim() : ''
  if (display) return display
  const name = typeof (user as any).name === 'string' ? (user as any).name.trim() : ''
  if (name) return name
  const firstLast = `${(user as any).first_name ?? ''} ${(user as any).last_name ?? ''}`.trim()
  if (firstLast) return firstLast
  return user.email || ''
}

export function getUserInitials(user: AuthUser | null): string {
  const name = getUserDisplayName(user)
  if (!name) return 'J'
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [authError, setAuthError] = useState<string | null>(null)

  const clearAuthError = useCallback(() => setAuthError(null), [])

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    if (!hasStoredSession()) { setUser(null); return null }
    try {
      const data = await apiFetch<AuthResponse | AuthUser>('/me')
      const nextUser = extractUser(data)
      if (nextUser) { setUser(nextUser); setAuthError(null); return nextUser }
      setUser(null)
      return null
    } catch (error) {
      if (!hasStoredSession()) setUser(null)
      throw error
    }
  }, [])

  useEffect(() => {
    let mounted = true
    const bootstrap = async () => {
      if (!hasStoredSession()) { if (mounted) setIsLoading(false); return }
      try { await refreshUser() } catch { /* session invalid */ } finally { if (mounted) setIsLoading(false) }
    }
    void bootstrap()
    return () => { mounted = false }
  }, [refreshUser])

  useEffect(() => {
    const handleForcedLogout = () => { setUser(null); setAuthError('Votre session a expiré. Veuillez vous reconnecter.') }
    window.addEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    setAuthError(null)
    try {
      const data = await apiFetch<AuthResponse>('/auth/login', { method: 'POST', body: { email, password }, skipAuth: true, retryOnUnauthorized: false })
      const tokens = extractTokens(data)
      if (!tokens) throw new Error('Réponse de connexion invalide (jetons manquants).')
      setTokens(tokens)
      const nextUser = extractUser(data) ?? (await refreshUser())
      if (!nextUser) throw new Error('Connexion réussie, mais le profil utilisateur est introuvable.')
      setUser(nextUser)
      return nextUser
    } catch (error) {
      const message = getErrorMessage(error, 'Impossible de vous connecter. Vérifiez vos identifiants.')
      setAuthError(message)
      throw error instanceof Error ? error : new Error(message)
    }
  }, [refreshUser])

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    setAuthError(null)
    try {
      const fullName = (payload.fullName || '').trim() || payload.email.split('@')[0]
      const data = await apiFetch<AuthResponse>('/auth/register', {
        method: 'POST',
        body: { fullName, email: payload.email, phone: payload.phone || undefined, password: payload.password },
        skipAuth: true,
        retryOnUnauthorized: false,
      })
      const tokens = extractTokens(data)
      if (tokens) {
        setTokens(tokens)
        const nextUser = extractUser(data) ?? (await refreshUser())
        if (nextUser) { setUser(nextUser); return nextUser }
      }
      return await login(payload.email, payload.password)
    } catch (error) {
      const message = getErrorMessage(error, "Impossible de créer le compte. Vérifiez les informations saisies.")
      setAuthError(message)
      throw error instanceof Error ? error : new Error(message)
    }
  }, [login, refreshUser])

  const logout = useCallback(async (): Promise<void> => {
    const refresh = (typeof window !== 'undefined') ? localStorage.getItem('jotaay_refresh_token') : null
    try { if (refresh) await apiFetch('/auth/logout', { method: 'POST', body: { refreshToken: refresh } }) } catch { /* ignore */ }
    finally { clearTokens(); setUser(null); setAuthError(null) }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    login,
    register,
    logout,
    refreshUser,
    clearAuthError,
  }), [user, isLoading, authError, login, register, logout, refreshUser, clearAuthError])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
