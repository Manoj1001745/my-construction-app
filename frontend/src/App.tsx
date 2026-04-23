import { useEffect, useMemo, useState } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { AuthModal } from './components/AuthModal'
import { BookingModal } from './components/BookingModal'
import { PublicProjectsPage } from './pages/PublicProjectsPage'
import { ProjectDetailsPage } from './pages/ProjectDetailsPage'
import { DashboardPage } from './pages/DashboardPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { useAuth } from './state/auth/useAuth'
import type { ProjectPublic } from './pages/types'

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const { state } = useAuth()

  const [authOpen, setAuthOpen] = useState(false)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [bookingProject, setBookingProject] = useState<ProjectPublic | null>(null)
  const [pendingBooking, setPendingBooking] = useState(false)

  const shouldHideShell = useMemo(() => location.pathname.startsWith('/reset-password'), [location.pathname])

  const openAuth = () => setAuthOpen(true)
  const closeAuth = () => {
    setAuthOpen(false)
    setPendingBooking(false)
  }

  const openBooking = (p: ProjectPublic) => {
    setBookingProject(p)
    if (state.status !== 'authenticated') {
      setPendingBooking(true)
      setAuthOpen(true)
      return
    }
    setBookingOpen(true)
  }

  const closeBooking = () => setBookingOpen(false)

  useEffect(() => {
    if (state.status === 'authenticated' && pendingBooking && bookingProject) {
      setAuthOpen(false)
      setPendingBooking(false)
      setBookingOpen(true)
    }
  }, [bookingProject, pendingBooking, state.status])

  const content = (
    <>
      <Routes>
        <Route path="/" element={<PublicProjectsPage onBookNow={openBooking} />} />
        <Route path="/projects/:id" element={<ProjectDetailsPage onBookNow={openBooking} />} />
        <Route
          path="/dashboard"
          element={
            state.status === 'authenticated' ? (
              <DashboardPage />
            ) : (
              <div className="rounded-xl border bg-white p-6 text-sm text-slate-700">
                Please sign in to access the dashboard.
                <div className="mt-3">
                  <button
                    className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
                    onClick={openAuth}
                  >
                    Login
                  </button>
                </div>
              </div>
            )
          }
        />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <AuthModal
        open={authOpen}
        onClose={() => {
          closeAuth()
        }}
      />

      <BookingModal
        open={bookingOpen}
        project={bookingProject}
        onClose={() => {
          closeBooking()
          // after booking, send user to dashboard
          if (state.status === 'authenticated') navigate('/dashboard')
        }}
      />
    </>
  )

  if (shouldHideShell) {
    return content
  }

  return <AppShell onOpenAuth={openAuth}>{content}</AppShell>
}
