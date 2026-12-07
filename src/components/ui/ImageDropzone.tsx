import { useId, useRef, useState } from 'react'
import { ImagePlus, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/Button'

type PreviewAspect = 'square' | 'landscape' | 'wide'

interface ImageDropzoneProps {
  value: string | null
  uploading: boolean
  progress: number
  disabled?: boolean
  error?: string | null
  /** Preview frame proportions for consistent mobile cards. */
  aspect?: PreviewAspect
  hint?: string
  onSelect: (file: File) => void
  onRemove: () => void
}

const aspectClass: Record<PreviewAspect, string> = {
  square: 'aspect-square w-full max-w-[9.5rem] sm:max-w-[10.5rem]',
  landscape: 'aspect-[4/3] w-full max-w-sm',
  wide: 'aspect-[16/9] w-full',
}

export function ImageDropzone({
  value,
  uploading,
  progress,
  disabled,
  error,
  aspect = 'landscape',
  hint = 'اسحب الصورة هنا أو اختر ملفاً من جهازك',
  onSelect,
  onRemove,
}: ImageDropzoneProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)

  function handleFiles(files: FileList | null) {
    const file = files?.[0]
    if (!file) return
    onSelect(file)
  }

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          if (!disabled && !uploading) handleFiles(e.dataTransfer.files)
        }}
        onClick={() => {
          if (!disabled && !uploading) inputRef.current?.click()
        }}
        className={`relative overflow-hidden rounded-xl border-2 border-dashed p-4 sm:p-5 transition duration-200 ${
          dragOver
            ? 'border-brand bg-highlight'
            : 'border-border-subtle bg-surface-muted/70 hover:border-brand/50'
        } ${disabled || uploading ? 'pointer-events-none opacity-70' : 'cursor-pointer'}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={disabled || uploading}
          onChange={(e) => {
            handleFiles(e.target.files)
            e.currentTarget.value = ''
          }}
        />

        {value ? (
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-stretch">
            <div
              className={`gold-frame shrink-0 overflow-hidden rounded-lg bg-canvas ${aspectClass[aspect]}`}
            >
              <img
                src={value}
                alt=""
                className="size-full object-cover"
                onError={(e) => {
                  ;(e.currentTarget as HTMLImageElement).style.opacity = '0.35'
                }}
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center text-center sm:text-start">
              <p className="text-sm font-bold text-charcoal">معاينة الصورة</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                اسحب صورة جديدة أو اضغط للاستبدال
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-3 text-center sm:py-4">
            <span className="flex size-11 items-center justify-center rounded-full bg-highlight text-brand sm:size-12">
              <ImagePlus className="size-5 sm:size-6" />
            </span>
            <p className="max-w-sm text-sm font-semibold leading-relaxed text-charcoal">
              {hint}
            </p>
            <span className="inline-flex min-h-10 items-center gap-2 rounded-md bg-brand px-3 py-2 text-xs font-bold text-matte">
              <Upload className="size-3.5" />
              اختيار صورة
            </span>
          </div>
        )}

        {uploading ? (
          <div className="absolute inset-x-0 bottom-0 bg-scrim/75 px-4 py-3 text-white backdrop-blur-sm">
            <div className="mb-2 flex items-center justify-between text-xs font-bold">
              <span>جاري رفع الصورة…</span>
              <span className="tabular-nums">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full brand-bar transition-[width] duration-200"
                style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {value ? (
          <Button
            type="button"
            variant="ghost"
            className="text-danger"
            disabled={disabled || uploading}
            onClick={(e) => {
              e.stopPropagation()
              onRemove()
            }}
          >
            <Trash2 className="size-4" />
            إزالة الصورة
          </Button>
        ) : null}
        {error ? (
          <p className="text-xs font-medium text-danger" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  )
}
