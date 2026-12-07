import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { ImageDropzone } from '@/components/ui/ImageDropzone'
import { ErrorBlock, LoadingBlock } from '@/components/ui/StateBlock'
import { useToast } from '@/context/ToastContext'
import { getSiteContent, updateSiteContent } from '@/services/contentService'
import { removeMediaImage, uploadMediaImage } from '@/services/mediaService'
import { translateArToEn } from '@/services/translateService'
import type { SiteContent } from '@/types/database'
import { friendlyError } from '@/utils/errors'

interface ContentForm {
  hero_badge_ar: string
  hero_title_ar: string
  hero_subtitle_ar: string
  hero_bg_url: string
  goal_title_ar: string
  goal_mission_ar: string
  goal_vision_ar: string
  goal_values_ar: string
}

function toForm(data: SiteContent): ContentForm {
  return {
    hero_badge_ar: data.hero_badge_ar ?? '',
    hero_title_ar: data.hero_title_ar ?? '',
    hero_subtitle_ar: data.hero_subtitle_ar ?? '',
    hero_bg_url: data.hero_bg_url ?? '',
    goal_title_ar: data.goal_title_ar ?? '',
    goal_mission_ar: data.goal_mission_ar ?? '',
    goal_vision_ar: data.goal_vision_ar ?? '',
    goal_values_ar: data.goal_values_ar ?? '',
  }
}

export function ContentPage() {
  const { push } = useToast()
  const [form, setForm] = useState<ContentForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getSiteContent()
      setForm(toForm(data))
    } catch (err) {
      setError(friendlyError(err, 'تعذر تحميل المحتوى'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function patch<K extends keyof ContentForm>(key: K, value: ContentForm[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  async function handleBgSelect(file: File) {
    if (!form) return
    setUploadError(null)
    setUploading(true)
    setProgress(0)
    try {
      const url = await uploadMediaImage(file, 'hero', setProgress)
      if (form.hero_bg_url && form.hero_bg_url !== url) {
        void removeMediaImage(form.hero_bg_url)
      }
      patch('hero_bg_url', url)
      push('تم رفع الصورة', 'success')
    } catch (err) {
      setUploadError(friendlyError(err, 'تعذر رفع الصورة'))
    } finally {
      setUploading(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form || saving || uploading) return
    setSaving(true)
    try {
      const [
        hero_badge_en,
        hero_title_en,
        hero_subtitle_en,
        goal_title_en,
        goal_mission_en,
        goal_vision_en,
        goal_values_en,
      ] = await Promise.all([
        translateArToEn(form.hero_badge_ar),
        translateArToEn(form.hero_title_ar),
        translateArToEn(form.hero_subtitle_ar),
        translateArToEn(form.goal_title_ar),
        translateArToEn(form.goal_mission_ar),
        translateArToEn(form.goal_vision_ar),
        translateArToEn(form.goal_values_ar),
      ])

      await updateSiteContent({
        hero_badge_ar: form.hero_badge_ar.trim(),
        hero_badge_en: hero_badge_en || form.hero_badge_ar.trim(),
        hero_title_ar: form.hero_title_ar.trim(),
        hero_title_en: hero_title_en || form.hero_title_ar.trim(),
        hero_subtitle_ar: form.hero_subtitle_ar.trim(),
        hero_subtitle_en: hero_subtitle_en || form.hero_subtitle_ar.trim(),
        hero_bg_url: form.hero_bg_url || '',
        goal_title_ar: form.goal_title_ar.trim(),
        goal_title_en: goal_title_en || form.goal_title_ar.trim(),
        goal_mission_ar: form.goal_mission_ar.trim(),
        goal_mission_en: goal_mission_en || form.goal_mission_ar.trim(),
        goal_vision_ar: form.goal_vision_ar.trim(),
        goal_vision_en: goal_vision_en || form.goal_vision_ar.trim(),
        goal_values_ar: form.goal_values_ar.trim(),
        goal_values_en: goal_values_en || form.goal_values_ar.trim(),
      })
      push('تم الحفظ بنجاح', 'success')
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر حفظ المحتوى'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingBlock label="جاري تحميل المحتوى…" />
  if (error || !form)
    return (
      <ErrorBlock
        message={error || 'تعذر تحميل المحتوى'}
        onRetry={() => void load()}
      />
    )

  return (
    <form onSubmit={handleSave} className="space-y-4 sm:space-y-6" noValidate>
      <p className="rounded-xl border border-brand/25 bg-highlight px-4 py-3 text-sm font-medium leading-relaxed text-ink-soft">
        الحقول بالعربية فقط — الترجمة الإنجليزية تُحدَّث تلقائياً عند الحفظ ليعمل
        زر EN في الموقع مباشرة.
      </p>

      <section className="panel-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <span className="h-8 w-1.5 shrink-0 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">
            صورة خلفية المتجر
          </h2>
        </div>
        <div className="space-y-3 p-4 sm:p-5 lg:p-6">
          <p className="text-sm leading-relaxed text-ink-soft">
            ارفع صورة خلفية الواجهة الرئيسية للمتجر. تظهر مباشرة في الصفحة
            الرئيسية بعد الحفظ.
          </p>
          <ImageDropzone
            value={form.hero_bg_url || null}
            uploading={uploading}
            progress={progress}
            disabled={saving}
            error={uploadError}
            aspect="wide"
            hint="اسحب صورة الخلفية هنا أو اختر ملفاً من جهازك"
            onSelect={(file) => void handleBgSelect(file)}
            onRemove={() => {
              const prev = form.hero_bg_url
              patch('hero_bg_url', '')
              void removeMediaImage(prev)
            }}
          />
        </div>
      </section>

      <section className="panel-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <span className="h-8 w-1.5 shrink-0 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">
            نصوص الواجهة الرئيسية
          </h2>
        </div>
        <div className="grid gap-4 p-4 sm:p-5 lg:p-6">
          <TextField
            label="شارة الواجهة"
            value={form.hero_badge_ar}
            onChange={(e) => patch('hero_badge_ar', e.target.value)}
          />
          <TextField
            label="العنوان الرئيسي"
            value={form.hero_title_ar}
            onChange={(e) => patch('hero_title_ar', e.target.value)}
          />
          <TextAreaField
            label="النص التوضيحي"
            value={form.hero_subtitle_ar}
            onChange={(e) => patch('hero_subtitle_ar', e.target.value)}
          />
        </div>
      </section>

      <section className="panel-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <span className="h-8 w-1.5 shrink-0 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">هدفنا</h2>
        </div>
        <div className="grid gap-4 p-4 sm:p-5 lg:p-6">
          <TextField
            label="عنوان القسم"
            value={form.goal_title_ar}
            onChange={(e) => patch('goal_title_ar', e.target.value)}
          />
          <TextAreaField
            label="الرسالة"
            value={form.goal_mission_ar}
            onChange={(e) => patch('goal_mission_ar', e.target.value)}
          />
          <TextAreaField
            label="الرؤية"
            value={form.goal_vision_ar}
            onChange={(e) => patch('goal_vision_ar', e.target.value)}
          />
          <TextAreaField
            label="القيم"
            hint="يمكنك الفصل بنقطة أو شرطة وسطية •"
            value={form.goal_values_ar}
            onChange={(e) => patch('goal_values_ar', e.target.value)}
          />
        </div>
      </section>

      <div className="sticky bottom-3 z-20 flex justify-stretch sm:static sm:justify-end">
        <Button
          type="submit"
          loading={saving}
          disabled={uploading}
          className="w-full shadow-panel sm:w-auto"
        >
          حفظ المحتوى
        </Button>
      </div>
    </form>
  )
}
