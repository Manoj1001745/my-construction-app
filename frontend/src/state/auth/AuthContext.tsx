import { createContext } from 'react'
import type { AuthState, Role, User } from './authTypes'

export type LoginInput = { email: string; password: string; remember?: boolean }
export type RegisterInput = { name: string; email: string; password: string; password_confirmation: string }

export type AuthContextValue = {
  state: AuthState
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  logout: () => Promise<void>
  refreshMe: () => Promise<void>
  hasRole: (roles: Role[]) => boolean
  requireAuth: () => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export const toRoleSafe = (role: unknown): Role => {
  if (role === 'admin' || role === 'manager' || role === 'worker' || role === 'client') return role
  return 'client'
}

export const toUserSafe = (raw: any): User => ({
  id: Number(raw?.id ?? 0),
  name: String(raw?.name ?? ''),
  email: String(raw?.email ?? ''),
  role: toRoleSafe(raw?.role),
})
