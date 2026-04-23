import { useMemo, useState } from 'react'
import { Modal } from './Modal'
import { Button, Input, TextArea } from './Form'
import { useAuth } from '../state/auth/useAuth'

type Props = {
  open: boolean
  onClose: () => void
  project?: {
    id: number
    title: string
    project_type: string | null
    location: string | null
    budget: number | null
  } | null
}

export function BookingModal({ open, onClose, project }: Props) {
  const { state } = useAuth()

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const initialType = project?.project_type ?? ''
  const initialLocation = project?.location ?? ''
  const initialBudget = project?.budget != null ? String(project.budget) : ''

  const [projectType, setProjectType] = useState(initialType)
  const [location, setLocation] = useState(initialLocation)
  const [budget, setBudget] = useState(initialBudget)
  const [description, setDescription] = useState('')
  const [requestedStartDate, setRequestedStartDate] = useState('')

  const title = useMemo(() => (project ? `Book: ${project.title}` : 'New booking'), [project])

  const resetMessages = () => {
    setError(null)
    setSuccess(null)
  }

  return (
    <Modal
      open={open}
      title={title}
      onClose={() => {
        resetMessages()
        onClose()
      }}
    >
      {state.status !== 'authenticated' ? (
        <div className="text-sm text-slate-700">Please sign in to create a booking.</div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault()
            resetMessages()
            setBusy(true)

            try {
              const { api } = await import('../lib/api')
              const payload = {
                project_id: project?.id ?? null,
                project_type: projectType,
                location,
                budget: budget ? Number(budget) : null,
                description: description || null,
                requested_start_date: requestedStartDate || null,
              }

              const res = await api.post('/bookings', payload)
              setSuccess(`Booking created (id: ${String(res.data?.id ?? '')}).`)
            } catch (e: any) {
              setError(e?.response?.data?.message ?? 'Unable to create booking.')
            } finally {
              setBusy(false)
            }
          }}
        >
          {error ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}
          {success ? (
            <div className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{success}</div>
          ) : null}

          <Input
            label="Project type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            required
          />
          <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          <Input label="Budget (optional)" inputMode="decimal" value={budget} onChange={(e) => setBudget(e.target.value)} />
          <Input
            label="Requested start date (optional)"
            type="date"
            value={requestedStartDate}
            onChange={(e) => setRequestedStartDate(e.target.value)}
          />
          <TextArea
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={busy} className="flex-1">
              {busy ? 'Submitting…' : 'Submit booking'}
            </Button>
            <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>
              Close
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
