import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { ProjectPublic } from './types'
import { Button } from '../components/Form'

type Props = {
  onBookNow: (project: ProjectPublic) => void
}

export function ProjectDetailsPage({ onBookNow }: Props) {
  const { id } = useParams()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [project, setProject] = useState<ProjectPublic | null>(null)

  useEffect(() => {
    const run = async () => {
      if (!id) return
      setBusy(true)
      setError(null)
      try {
        const res = await api.get(`/public/projects/${id}`)
        setProject(res.data as ProjectPublic)
      } catch (e: any) {
        setError(e?.response?.data?.message ?? 'Failed to load project.')
      } finally {
        setBusy(false)
      }
    }
    void run()
  }, [id])

  if (busy && !project) return <div className="text-sm text-slate-600">Loading…</div>
  if (error) return <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
  if (!project) return <div className="text-sm text-slate-700">Not found.</div>

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-white p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">{project.code}</div>
            <div className="text-2xl font-semibold text-slate-900">{project.title}</div>
          </div>
          <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {project.status ?? '—'}
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="text-slate-500">Type</div>
            <div className="font-medium text-slate-900">{project.project_type ?? '—'}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="text-slate-500">Location</div>
            <div className="font-medium text-slate-900">{project.location ?? '—'}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="text-slate-500">Budget</div>
            <div className="font-medium text-slate-900">{formatMoney(project.budget)}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-4 text-sm">
            <div className="text-slate-500">Progress</div>
            <div className="font-medium text-slate-900">{project.progress_percent ?? 0}%</div>
            <div className="mt-2 h-2 rounded-full bg-slate-200">
              <div
                className="h-2 rounded-full bg-slate-900"
                style={{ width: `${Math.max(0, Math.min(100, project.progress_percent ?? 0))}%` }}
              />
            </div>
          </div>
        </div>

        {project.description ? (
          <div className="mt-4 text-sm text-slate-700">
            <div className="mb-1 text-slate-500">Description</div>
            <div>{project.description}</div>
          </div>
        ) : null}

        <div className="mt-5 flex gap-2">
          <Button onClick={() => onBookNow(project)} className="flex-1">
            Book now
          </Button>
          <Button variant="secondary" className="flex-1" onClick={() => history.back()}>
            Back
          </Button>
        </div>
      </div>
    </div>
  )
}

function formatMoney(value: number | null) {
  if (value == null) return '—'
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value)
}
