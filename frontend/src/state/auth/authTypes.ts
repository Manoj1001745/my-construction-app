export type Role = 'admin' | 'manager' | 'worker' | 'client'

export type User = {
  id: number
  name: string
  email: string
  role: Role
}

export type AuthState = {
  status: 'anonymous' | 'authenticated'
  token: string | null
  user: User | null
}
