import { AlertCircle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function LoadingBlock({ label = 'جاري التحميل…' }: { label?: string }) {
  return (
    <div className="panel-surface flex min-h-48 flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="size-8 animate-spin rounded-full border-2 border-brand border-r-transparent" />
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
    </div>
  )
}

export function EmptyBlock({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="panel-surface flex min-h-52 flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-highlight text-brand">
        <Inbox className="size-6" />
      </span>
      <div>
        <h3 className="text-base font-extrabold text-obsidian">{title}</h3>
        {description ? (
          <p className="mt-1 max-w-md text-sm text-ink-soft">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  )
}

export function ErrorBlock({
  message,
  onRetry,
  retryLabel = 'إعادة المحاولة',
}: {
  message: string
  onRetry?: () => void
  retryLabel?: string
}) {
  return (
    <div className="panel-surface flex min-h-48 flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-danger/15 text-danger">
        <AlertCircle className="size-6" />
      </span>
      <p className="max-w-md text-sm font-semibold text-ink-soft">{message}</p>
      {onRetry ? (
        <Button type="button" variant="secondary" onClick={onRetry}>
          <RefreshCw className="size-4" />
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
