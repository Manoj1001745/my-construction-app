import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button, Input } from '../components/Form'
import { api } from '../lib/api'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''

  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Reset password</h1>
        <p className="text-sm text-slate-600">Set a new password for your account.</p>
      </div>

      {err ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</div> : null}
      {msg ? <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{msg}</div> : null}

      <form
        className="space-y-3 rounded-xl border bg-white p-6"
        onSubmit={async (e) => {
          e.preventDefault()
          setErr(null)
          setMsg(null)
          setBusy(true)
          try {
            await api.post('/auth/reset-password', {
              token,
              email,
              password,
              password_confirmation: password,
            })
            setMsg('Password reset successful. You can now login.')
          } catch (e: any) {
            setErr(e?.response?.data?.message ?? 'Unable to reset password.')
          } finally {
            setBusy(false)
          }
        }}
      >
        <Input label="Email" value={email} readOnly />
        <Input label="Token" value={token} readOnly />
        <Input
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? 'Saving…' : 'Reset password'}
        </Button>
      </form>
    </div>
  )
}
