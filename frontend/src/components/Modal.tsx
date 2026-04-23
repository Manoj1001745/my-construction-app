type Props = {
  open: boolean
  title?: string
  children: React.ReactNode
  onClose: () => void
}

export function Modal({ open, title, children, onClose }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-xl bg-white shadow-lg">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <div className="text-base font-semibold text-slate-900">{title ?? ''}</div>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100"
              onClick={onClose}
            >
              Close
            </button>
          </div>
          <div className="px-5 py-4">{children}</div>
        </div>
      </div>
    </div>
  )
}
