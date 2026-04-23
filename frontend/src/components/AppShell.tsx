import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../state/auth/useAuth'
import { Button } from './Form'

type Props = {
  onOpenAuth: () => void
  children: React.ReactNode
}

export function AppShell({ onOpenAuth, children }: Props) {
  const { state, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-sm font-semibold text-slate-900">
            My Construction
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `rounded-md px-2 py-1 ${isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'}`
              }
              end
            >
              Projects
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `rounded-md px-2 py-1 ${isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-50'}`
              }
            >
              Dashboard
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            {state.status === 'authenticated' ? (
              <>
                <div className="hidden text-xs text-slate-600 sm:block">
                  {state.user?.name} ({state.user?.role})
                </div>
                <Button
                  variant="secondary"
                  onClick={() => {
                    void logout()
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <Button onClick={onOpenAuth}>Login</Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  )
}
