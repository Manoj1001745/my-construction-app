import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="rounded-xl border bg-white p-6 text-sm text-slate-700">
      <div className="mb-2 text-base font-semibold text-slate-900">Page not found</div>
      <Link className="text-slate-900 underline" to="/">
        Go to Projects
      </Link>
    </div>
  )
}
