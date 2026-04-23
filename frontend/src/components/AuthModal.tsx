import { useMemo, useState } from 'react'
import { Modal } from './Modal'
import { Button, Input } from './Form'
import { useAuth } from '../state/auth/useAuth'

type Props = {
  open: boolean
  onClose: () => void
}

type Tab = 'login' | 'register' | 'forgot'

export function AuthModal({ open, onClose }: Props) {
  const { login, register } = useAuth()
  const [tab, setTab] = useState<Tab>('login')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const title = useMemo(() => {
    if (tab === 'login') return 'Sign in'
    if (tab === 'register') return 'Create account'
    return 'Forgot password'
  }, [tab])

  return (
    <Modal
      open={open}
      title={title}
      onClose={() => {
        setError(null)
        setBusy(false)
        onClose()
      }}
    >
      <div className="mb-4 flex gap-2">
        <Button variant={tab === 'login' ? 'primary' : 'secondary'} onClick={() => setTab('login')}>
          Login
        </Button>
        <Button
          variant={tab === 'register' ? 'primary' : 'secondary'}
          onClick={() => setTab('register')}
        >
          Register
        </Button>
        <Button variant={tab === 'forgot' ? 'primary' : 'secondary'} onClick={() => setTab('forgot')}>
          Forgot
        </Button>
      </div>

      {error ? <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      {tab === 'login' ? (
        <LoginForm
          busy={busy}
          onSubmit={async (email, password) => {
            setBusy(true)
            setError(null)
            try {
              await login({ email, password })
              onClose()
            } catch (e: any) {
              setError(e?.response?.data?.message ?? 'Unable to login.')
            } finally {
              setBusy(false)
            }
          }}
        />
      ) : null}

      {tab === 'register' ? (
        <RegisterForm
          busy={busy}
          onSubmit={async (name, email, password) => {
            setBusy(true)
            setError(null)
            try {
              await register({
                name,
                email,
                password,
                password_confirmation: password,
              })
              onClose()
            } catch (e: any) {
              const msg = e?.response?.data?.message ?? 'Unable to register.'
              setError(msg)
            } finally {
              setBusy(false)
            }
          }}
        />
      ) : null}

      {tab === 'forgot' ? <ForgotPasswordForm onClose={onClose} setError={setError} /> : null}
    </Modal>
  )
}

function LoginForm({
  busy,
  onSubmit,
}: {
  busy: boolean
  onSubmit: (email: string, password: string) => Promise<void>
}) {
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('password')

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(email, password)
      }}
    >
      <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? 'Signing in…' : 'Sign in'}
      </Button>
    </form>
  )
}

function RegisterForm({
  busy,
  onSubmit,
}: {
  busy: boolean
  onSubmit: (name: string, email: string, password: string) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(name, email, password)
      }}
    >
      <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
      <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <Input
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <Button type="submit" disabled={busy} className="w-full">
        {busy ? 'Creating…' : 'Create account'}
      </Button>
    </form>
  )
}

function ForgotPasswordForm({
  onClose,
  setError,
}: {
  onClose: () => void
  setError: (msg: string | null) => void
}) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string | null>(null)

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        setError(null)
        setSent(null)
        try {
          const { api } = await import('../lib/api')
          const res = await api.post('/auth/forgot-password', { email })
          setSent(String(res.data?.message ?? 'If the email exists, a reset link has been sent.'))
        } catch (e: any) {
          setError(e?.response?.data?.message ?? 'Unable to send reset email.')
        } finally {
          setBusy(false)
        }
      }}
    >
      <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />

      {sent ? <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{sent}</div> : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={busy} className="flex-1">
          {busy ? 'Sending…' : 'Send reset link'}
        </Button>
        <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
          Done
        </Button>
      </div>
    </form>
  )
}
