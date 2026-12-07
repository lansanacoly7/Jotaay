import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  apiFetch,
  AUTH_LOGOUT_EVENT,
  clearTokens,
  getErrorMessage,
  hasStoredSession,
  setTokens,
} from './api'

export type AuthUser = {
  id: number | string
  email: string
  username?: string
  first_name?: string
  last_name?: string
  display_name?: string
  name?: string
  avatar?: string | null
  is_premium?: boolean
  coins?: number
  [key: string]: unknown
}

type AuthTokens = {
  access: string
  refresh: string
}

type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  email: string
  password: string
  password_confirm?: string
  first_name?: string
  last_name?: string
  username?: string
}

type AuthResponse = {
  access?: string
  refresh?: string
  access_token?: string
  refresh_token?: string
  tokens?: { access?: string; refresh?: string }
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

function extractTokens(data: unknown): AuthTokens | null {
  if (!isRecord(data)) return null
  const access =
    (typeof data.access === 'string' && data.access) ||
    (typeof data.access_token === 'string' && data.access_token) ||
    (isRecord(data.tokens) && typeof data.tokens.access === 'string' && data.tokens.access) ||
    null
  const refresh =
    (typeof data.refresh === 'string' && data.refresh) ||
    (typeof data.refresh_token === 'string' && data.refresh_token) ||
    (isRecord(data.tokens) && typeof data.tokens.refresh === 'string' && data.tokens.refresh) ||
    null
  if (access && refresh) return { access, refresh }
  return null
}

function extractUser(data: unknown): AuthUser | null {
  if (!isRecord(data)) return null
  if (isRecord(data.user)) return data.user as AuthUser
  // Some backends return the user object directly at root (e.g. /api/me)
  if ('email' in data && ('id' in data || 'username' in data || 'first_name' in data)) {
    return data as AuthUser
  }
  return null
}

export function getUserDisplayName(user: AuthUser | null): string {
  if (!user) return ''
  const display = (user.display_name || user.name || '').trim()
  if (display) return display
  const firstLast = `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim()
  if (firstLast) return firstLast
  if (user.username && user.username.trim()) return user.username.trim()
  return user.email
}

export function getUserInitials(user: AuthUser | null): string {
  const name = getUserDisplayName(user)
  if (!name) return 'A'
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
    if (!hasStoredSession()) {
      setUser(null)
      return null
    }
    try {
      const data = await apiFetch<AuthResponse | AuthUser>('/api/me')
      const nextUser = extractUser(data)
      if (nextUser) {
        setUser(nextUser)
        setAuthError(null)
        return nextUser
      }
      // If /api/me returns an unexpected shape but request succeeded, keep session but no user details.
      setUser(null)
      return null
    } catch (error) {
      // apiFetch already clears tokens on unrecoverable 401; reflect that.
      if (!hasStoredSession()) {
        setUser(null)
      }
      throw error
    }
  }, [])

  useEffect(() => {
    let mounted = true
    const bootstrap = async () => {
      if (!hasStoredSession()) {
        if (mounted) setIsLoading(false)
        return
      }
      try {
        await refreshUser()
      } catch {
        // Session invalid/expired; state already cleaned by apiFetch/refreshUser.
      } finally {
        if (mounted) setIsLoading(false)
      }
    }
    void bootstrap()
    return () => {
      mounted = false
    }
  }, [refreshUser])

  useEffect(() => {
    const handleForcedLogout = () => {
      setUser(null)
      setAuthError('Votre session a expiré. Veuillez vous reconnecter.')
    }
    window.addEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, handleForcedLogout)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    setAuthError(null)
    try {
      const data = await apiFetch<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: { email, password } satisfies LoginPayload,
        skipAuth: true,
        retryOnUnauthorized: false,
      })

      const tokens = extractTokens(data)
      if (tokens) {
        setTokens(tokens)
      }

      const userFromResponse = extractUser(data)
      if (userFromResponse) {
        setUser(userFromResponse)
        return userFromResponse
      }

      const fetched = await refreshUser()
      if (fetched) return fetched

      throw new Error('Connexion réussie mais le profil utilisateur est introuvable.')
    } catch (error) {
      const message = getErrorMessage(error, 'Impossible de vous connecter. Vérifiez vos identifiants.')
      setAuthError(message)
      throw error instanceof Error ? error : new Error(message)
    }
  }, [refreshUser])

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    setAuthError(null)
    try {
      const data = await apiFetch<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: payload,
        skipAuth: true,
        retryOnUnauthorized: false,
      })

      const tokens = extractTokens(data)
      if (tokens) {
        setTokens(tokens)
        const userFromResponse = extractUser(data)
        if (userFromResponse) {
          setUser(userFromResponse)
          return userFromResponse
        }
        const fetched = await refreshUser()
        if (fetched) return fetched
      }

      // Some backends require explicit login after register.
      return await login(payload.email, payload.password)
    } catch (error) {
      const message = getErrorMessage(error, "Impossible de créer le compte. Vérifiez les informations saisies.")
      setAuthError(message)
      throw error instanceof Error ? error : new Error(message)
    }
  }, [login, refreshUser])

  const logout = useCallback(async (): Promise<void> => {
    setAuthError(null)
    try {
      // Best-effort server-side logout; ignore failures.
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // ignore
    } finally {
      clearTokens()
      setUser(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      authError,
      login,
      register,
      logout,
      refreshUser,
      clearAuthError,
    }),
    [user, isLoading, authError, login, register, logout, refreshUser, clearAuthError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.')
  }
  return ctx
}
