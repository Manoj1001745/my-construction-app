import { useCallback, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { storage } from '../../lib/storage'
import { AuthContext, toUserSafe } from './AuthContext'
import type { AuthState, Role } from './authTypes'
import type { LoginInput, RegisterInput } from './AuthContext'

type Props = { children: React.ReactNode }

export function AuthProvider({ children }: Props) {
  const [state, setState] = useState<AuthState>(() => {
    const token = storage.getToken()
    const user = storage.getUser()
    if (token && user) return { status: 'authenticated', token, user }
    return { status: 'anonymous', token: null, user: null }
  })

  const login = useCallback(async (input: LoginInput) => {
    const res = await api.post('/auth/login', input)
    const token = String(res.data?.token ?? '')
    const user = toUserSafe(res.data?.user)
    if (!token) throw new Error('Missing token')

    storage.setToken(token)
    storage.setUser(user)
    setState({ status: 'authenticated', token, user })
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const res = await api.post('/auth/register', input)
    const token = String(res.data?.token ?? '')
    const user = toUserSafe(res.data?.user)
    if (!token) throw new Error('Missing token')

    storage.setToken(token)
    storage.setUser(user)
    setState({ status: 'authenticated', token, user })
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      storage.clearAuth()
      setState({ status: 'anonymous', token: null, user: null })
    }
  }, [])

  const refreshMe = useCallback(async () => {
    const token = storage.getToken()
    if (!token) {
      storage.clearAuth()
      setState({ status: 'anonymous', token: null, user: null })
      return
    }

    try {
      const res = await api.get('/auth/me')
      const user = toUserSafe(res.data?.user)
      storage.setUser(user)
      setState({ status: 'authenticated', token, user })
    } catch {
      storage.clearAuth()
      setState({ status: 'anonymous', token: null, user: null })
    }
  }, [])

  const hasRole = useCallback(
    (roles: Role[]) => {
      const r = state.user?.role
      if (!r) return false
      return roles.includes(r)
    },
    [state.user?.role],
  )

  const requireAuth = useCallback(() => state.status === 'authenticated', [state.status])

  const value = useMemo(
    () => ({ state, login, register, logout, refreshMe, hasRole, requireAuth }),
    [state, login, register, logout, refreshMe, hasRole, requireAuth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
