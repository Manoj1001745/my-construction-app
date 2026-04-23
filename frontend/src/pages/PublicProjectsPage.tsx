import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import type { LaravelPaginator, ProjectPublic } from './types'
import { Button, Input } from '../components/Form'

type Props = {
  onBookNow: (project: ProjectPublic) => void
}

export function PublicProjectsPage({ onBookNow }: Props) {
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [pageUrl, setPageUrl] = useState<string | null>(null)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<LaravelPaginator<ProjectPublic> | null>(null)

  const queryParams = useMemo(() => {
    const params: Record<string, string> = {}
    if (q) params.q = q
    if (status) params.status = status
    return params
  }, [q, status])

  const load = async (url?: string | null) => {
    setBusy(true)
    setError(null)
    try {
      const res = url
        ? await api.get(url)
        : await api.get('/public/projects', {
            params: queryParams,
          })
      setData(res.data as LaravelPaginator<ProjectPublic>)
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Failed to load projects.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    setPageUrl(null)
    void load(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, status])

  useEffect(() => {
    if (pageUrl) void load(pageUrl)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageUrl])

  return (
    <div className="space-y-5">
      <div className="rounded-xl border bg-white p-6">
        <div className="text-xs font-medium text-slate-500">My Construction</div>
        <div className="mt-1 text-2xl font-semibold text-slate-900">Browse projects</div>
        <div className="mt-2 text-sm text-slate-600">
          Explore project designs and details publicly. Book a project when you’re ready.
        </div>
      </div>

      <div className="rounded-xl border bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input label="Search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, type, location, code…" />
          </div>
          <div className="w-full sm:w-56">
            <Input label="Status" value={status} onChange={(e) => setStatus(e.target.value)} placeholder="planned / active / done" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-600">Browse designs and projects without logging in.</p>
        </div>
        <Button variant="secondary" onClick={() => void load(null)} disabled={busy}>
          Refresh
        </Button>
      </div>

      {error ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      {busy && !data ? <div className="text-sm text-slate-600">Loading…</div> : null}

      {data && data.data.length === 0 ? (
        <div className="rounded-xl border bg-white p-6 text-sm text-slate-700">No projects found.</div>
      ) : null}

      {data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((p) => (
            <div key={p.id} className="rounded-xl border bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="mb-1 text-xs font-medium text-slate-500">{p.code}</div>
                  <div className="text-base font-semibold text-slate-900">{p.title}</div>
                </div>
                <StatusPill status={p.status ?? ''} />
              </div>

              <div className="mt-2 space-y-1 text-sm text-slate-700">
                <div>
                  <span className="text-slate-500">Type:</span> {p.project_type ?? '—'}
                </div>
                <div>
                  <span className="text-slate-500">Location:</span> {p.location ?? '—'}
                </div>
                <div>
                  <span className="text-slate-500">Budget:</span> {formatMoney(p.budget)}
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <div>Progress</div>
                  <div>{p.progress_percent ?? 0}%</div>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-slate-900"
                    style={{ width: `${Math.max(0, Math.min(100, p.progress_percent ?? 0))}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button className="flex-1" onClick={() => onBookNow(p)}>
                  Book now
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    window.location.href = `/projects/${p.id}`
                  }}
                >
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {data ? (
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-600">
            Page {data.current_page} of {data.last_page} — Total {data.total}
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={!data.prev_page_url || busy}
              onClick={() => setPageUrl(data.prev_page_url)}
            >
              Prev
            </Button>
            <Button
              variant="secondary"
              disabled={!data.next_page_url || busy}
              onClick={() => setPageUrl(data.next_page_url)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const label = status || '—'
  return <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{label}</div>
}

function formatMoney(value: number | null) {
  if (value == null) return '—'
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value)
}
