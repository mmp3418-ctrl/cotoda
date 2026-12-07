import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField, ToggleField } from '@/components/ui/Field'
import { ImageDropzone } from '@/components/ui/ImageDropzone'
import { ErrorBlock, LoadingBlock } from '@/components/ui/StateBlock'
import { useToast } from '@/context/ToastContext'
import {
  listPromoBanners,
  removePromoImage,
  updatePromoBanner,
  uploadPromoImage,
} from '@/services/promoService'
import { translateArToEn } from '@/services/translateService'
import {
  PROMO_SLOT_LABELS,
  type PromoBanner,
} from '@/types/database'
import { friendlyError } from '@/utils/errors'

interface PromoForm {
  badge_ar: string
  title_ar: string
  subtitle_ar: string
  image_url: string
  is_active: boolean
}

type UploadState = Record<
  string,
  { uploading: boolean; progress: number; error: string | null }
>

function toForm(row: PromoBanner): PromoForm {
  return {
    badge_ar: row.badge_ar ?? '',
    title_ar: row.title_ar ?? '',
    subtitle_ar: row.subtitle_ar ?? '',
    image_url: row.image_url ?? '',
    is_active: Boolean(row.is_active),
  }
}

export function PromosPage() {
  const { push } = useToast()
  const [rows, setRows] = useState<PromoBanner[]>([])
  const [forms, setForms] = useState<Record<string, PromoForm>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [uploads, setUploads] = useState<UploadState>({})

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listPromoBanners()
      setRows(data)
      const next: Record<string, PromoForm> = {}
      for (const row of data) next[row.id] = toForm(row)
      setForms(next)
    } catch (err) {
      setError(friendlyError(err, 'تعذر تحميل البطاقات الدعائية'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function patchForm(id: string, patch: Partial<PromoForm>) {
    setForms((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }))
  }

  async function handleImageSelect(id: string, file: File) {
    setUploads((prev) => ({
      ...prev,
      [id]: { uploading: true, progress: 0, error: null },
    }))
    try {
      const url = await uploadPromoImage(file, (progress) => {
        setUploads((prev) => ({
          ...prev,
          [id]: {
            uploading: true,
            progress,
            error: null,
          },
        }))
      })
      const previous = forms[id]?.image_url
      patchForm(id, { image_url: url })
      if (previous && previous !== url) void removePromoImage(previous)
      push('تم رفع الصورة', 'success')
      setUploads((prev) => ({
        ...prev,
        [id]: { uploading: false, progress: 100, error: null },
      }))
    } catch (err) {
      setUploads((prev) => ({
        ...prev,
        [id]: {
          uploading: false,
          progress: 0,
          error: friendlyError(err, 'تعذر رفع الصورة'),
        },
      }))
    }
  }

  async function handleSave(id: string) {
    const form = forms[id]
    if (!form || savingId) return

    if (!form.title_ar.trim()) {
      push('عنوان البطاقة مطلوب', 'error')
      return
    }

    setSavingId(id)
    try {
      const [badge_en, title_en, subtitle_en] = await Promise.all([
        translateArToEn(form.badge_ar),
        translateArToEn(form.title_ar),
        translateArToEn(form.subtitle_ar),
      ])

      await updatePromoBanner(id, {
        badge_ar: form.badge_ar.trim(),
        badge_en: badge_en || form.badge_ar.trim(),
        title_ar: form.title_ar.trim(),
        title_en: title_en || form.title_ar.trim(),
        subtitle_ar: form.subtitle_ar.trim(),
        subtitle_en: subtitle_en || form.subtitle_ar.trim(),
        image_url: form.image_url || '',
        is_active: form.is_active,
      })
      push('تم الحفظ بنجاح', 'success')
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر حفظ البطاقة'), 'error')
    } finally {
      setSavingId(null)
    }
  }

  if (loading) return <LoadingBlock label="جاري تحميل البطاقات الدعائية…" />
  if (error)
    return <ErrorBlock message={error} onRetry={() => void load()} />

  return (
    <div className="space-y-5">
      <p className="reveal-up rounded-xl border border-brand/25 bg-highlight px-4 py-3 text-sm font-medium text-ink-soft">
        أربع بطاقات عرض للصفحة الرئيسية — أدخل النصوص بالعربية وارفع الصورة
        مباشرة. الترجمة الإنجليزية تُحدَّث تلقائياً عند الحفظ.
      </p>

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-2">
        {rows.map((row, index) => {
          const form = forms[row.id]
          if (!form) return null
          const upload = uploads[row.id] ?? {
            uploading: false,
            progress: 0,
            error: null,
          }

          return (
            <article
              key={row.id}
              className="panel-surface reveal-up overflow-hidden"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand text-sm font-extrabold text-matte tabular-nums">
                    {row.slot_order}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-extrabold text-obsidian">
                      {PROMO_SLOT_LABELS[row.id] ?? `بطاقة ${row.slot_order}`}
                    </h2>
                    <p className="text-xs text-muted">عرض الصفحة الرئيسية</p>
                  </div>
                </div>
                <span
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                    form.is_active
                      ? 'bg-success/15 text-success'
                      : 'bg-highlight text-muted'
                  }`}
                >
                  {form.is_active ? 'مفعّلة' : 'متوقفة'}
                </span>
              </div>

              <div className="space-y-4 p-4 sm:p-5 lg:p-6">
                <div>
                  <p className="mb-2 text-sm font-semibold text-charcoal">
                    صورة البطاقة
                  </p>
                  <ImageDropzone
                    value={form.image_url || null}
                    uploading={upload.uploading}
                    progress={upload.progress}
                    disabled={savingId === row.id}
                    error={upload.error}
                    aspect="landscape"
                    onSelect={(file) => void handleImageSelect(row.id, file)}
                    onRemove={() => {
                      const prev = form.image_url
                      patchForm(row.id, { image_url: '' })
                      void removePromoImage(prev)
                    }}
                  />
                </div>

                <TextField
                  label="الشارة"
                  value={form.badge_ar}
                  onChange={(e) =>
                    patchForm(row.id, { badge_ar: e.target.value })
                  }
                  placeholder="مثال: إصدار فاخر"
                />
                <TextField
                  label="العنوان"
                  value={form.title_ar}
                  onChange={(e) =>
                    patchForm(row.id, { title_ar: e.target.value })
                  }
                  placeholder="عنوان البطاقة بالعربية"
                />
                <TextAreaField
                  label="النص التوضيحي"
                  value={form.subtitle_ar}
                  onChange={(e) =>
                    patchForm(row.id, { subtitle_ar: e.target.value })
                  }
                  placeholder="جملة قصيرة داعمة…"
                />
                <ToggleField
                  label="عرض البطاقة في الصفحة الرئيسية"
                  checked={form.is_active}
                  onChange={(checked) =>
                    patchForm(row.id, { is_active: checked })
                  }
                  disabled={savingId === row.id || upload.uploading}
                />

                <div className="flex justify-stretch pt-1 sm:justify-end">
                  <Button
                    type="button"
                    className="w-full sm:w-auto"
                    loading={savingId === row.id}
                    disabled={upload.uploading}
                    onClick={() => void handleSave(row.id)}
                  >
                    حفظ البطاقة
                  </Button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
