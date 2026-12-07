import { X } from 'lucide-react'
import { useToast } from '@/context/ToastContext'

const toneClass = {
  success: 'border-success/40 bg-success/15 text-success',
  error: 'border-danger/40 bg-danger/15 text-danger',
  info: 'border-brand/40 bg-highlight text-brand',
} as const

export function ToastStack() {
  const { toasts, dismiss } = useToast()

  if (toasts.length === 0) return null

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex max-w-md items-start gap-3 rounded-xl border px-4 py-3 text-sm font-bold shadow-panel backdrop-blur-md ${toneClass[toast.tone]}`}
        >
          <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            className="shrink-0 rounded p-1 opacity-70 hover:opacity-100"
            onClick={() => dismiss(toast.id)}
            aria-label="إغلاق"
          >
            <X className="size-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
