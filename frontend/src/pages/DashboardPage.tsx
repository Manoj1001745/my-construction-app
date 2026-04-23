import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { useAuth } from '../state/auth/useAuth'
import type { DashboardResponse } from './types'

export function DashboardPage() {
  const { state, refreshMe } = useAuth()
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (state.status !== 'authenticated') return
    void refreshMe()
  }, [refreshMe, state.status])

  useEffect(() => {
    const run = async () => {
      if (state.status !== 'authenticated') return
      setError(null)
      try {
        const res = await api.get('/dashboard')
        setData(res.data as DashboardResponse)
      } catch (e: any) {
        setError(e?.response?.data?.message ?? 'Failed to load dashboard.')
      }
    }
    void run()
  }, [state.status])

  const bookingsByMonth = data?.charts?.bookingsByMonth ?? []
  const maxBookings = useMemo(
    () => bookingsByMonth.reduce((max, item) => Math.max(max, item.count), 0),
    [bookingsByMonth],
  )

  const totalCostLabel = useMemo(() => {
    const total = data?.stats?.totalCost
    if (total == null) return '—'
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(total)
  }, [data?.stats?.totalCost])

  if (state.status !== 'authenticated') {
    return <div className="rounded-xl border bg-white p-6 text-sm text-slate-700">Please sign in.</div>
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-600">Overview of activity and recent updates.</p>
      </div>

      {error ? <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Projects" value={data?.stats?.projects ?? '—'} />
        <StatCard label="Workers" value={data?.stats?.workers ?? '—'} />
        <StatCard label="Bookings" value={data?.stats?.bookings ?? '—'} />
        <StatCard label="Total cost" value={totalCostLabel} prefix="$" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-900">Bookings (last 6 months)</div>
              <div className="mt-0.5 text-xs text-slate-600">Trend based on booking creation date</div>
            </div>
            <div className="text-xs text-slate-500">Total: {data?.stats?.bookings ?? '—'}</div>
          </div>

          {bookingsByMonth.length === 0 ? (
            <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">No chart data yet.</div>
          ) : (
            <div className="mt-5 grid grid-cols-6 gap-2">
              {bookingsByMonth.map((item) => {
                const h = maxBookings > 0 ? Math.round((item.count / maxBookings) * 88) : 0
                return (
                  <div key={item.month} className="flex flex-col items-stretch gap-2">
                    <div className="flex h-24 items-end rounded-lg bg-slate-50 p-2">
                      <div
                        className="w-full rounded-md bg-slate-900"
                        style={{ height: `${Math.max(4, h)}px` }}
                        title={`${item.month}: ${String(item.count)}`}
                      />
                    </div>
                    <div className="text-center text-[11px] leading-4 text-slate-600">{item.month}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-white p-6">
          <div className="text-sm font-semibold text-slate-900">Signed in as</div>
          <div className="mt-2 text-sm text-slate-700">{state.user?.name}</div>
          <div className="text-sm text-slate-700">{state.user?.email}</div>
          <div className="mt-1 text-sm text-slate-700">Role: {state.user?.role}</div>

          <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
            Tip: seed demo data via Laravel `php artisan migrate:fresh --seed`.
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border bg-white p-6">
          <div className="text-sm font-semibold text-slate-900">Recent bookings</div>
          <div className="mt-3 space-y-3">
            {(data?.recent?.bookings ?? []).length === 0 ? (
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">No bookings yet.</div>
            ) : (
              (data?.recent?.bookings ?? []).map((b) => (
                <div key={b.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-medium text-slate-900">
                      {b.user?.name ?? 'Unknown user'}
                      <span className="ml-2 text-xs font-normal text-slate-500">({b.status})</span>
                    </div>
                    <div className="text-xs text-slate-500">#{b.id}</div>
                  </div>
                  <div className="mt-2 text-sm text-slate-700">
                    <span className="text-slate-500">Location:</span> {b.location}
                  </div>
                  {b.project ? (
                    <div className="mt-1 text-sm text-slate-700">
                      <span className="text-slate-500">Project:</span> {b.project.code} — {b.project.title}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6">
          <div className="text-sm font-semibold text-slate-900">Recent projects</div>
          <div className="mt-3 space-y-3">
            {(data?.recent?.projects ?? []).length === 0 ? (
              <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">No projects yet.</div>
            ) : (
              (data?.recent?.projects ?? []).map((p) => (
                <div key={p.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="text-xs font-medium text-slate-500">{p.code}</div>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">{p.title}</div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-700">
                    <div>
                      <span className="text-slate-500">Status:</span> {p.status ?? '—'}
                    </div>
                    <div>
                      <span className="text-slate-500">Progress:</span> {p.progress_percent ?? 0}%
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  prefix,
}: {
  label: string
  value: string | number
  prefix?: string
}) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">
        {prefix ? <span className="mr-1 text-slate-500">{prefix}</span> : null}
        {value}
      </div>
    </div>
  )
}
