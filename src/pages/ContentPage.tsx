import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TextAreaField, TextField } from '@/components/ui/Field'
import { ErrorBlock, LoadingBlock } from '@/components/ui/StateBlock'
import { useToast } from '@/context/ToastContext'
import { getSiteContent, updateSiteContent } from '@/services/contentService'
import { translateArToEn } from '@/services/translateService'
import type { SiteContent } from '@/types/database'
import { friendlyError } from '@/utils/errors'

interface ContentForm {
  hero_badge_ar: string
  hero_title_ar: string
  hero_subtitle_ar: string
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

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form || saving) return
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
    <form onSubmit={handleSave} className="space-y-6" noValidate>
      <p className="rounded-lg border border-brand/25 bg-highlight px-4 py-3 text-sm font-medium text-ink-soft">
        الحقول بالعربية فقط — الترجمة الإنجليزية تُحدَّث تلقائياً عند الحفظ ليعمل
        زر EN في الموقع مباشرة.
      </p>

      <section className="panel-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
          <span className="h-8 w-1.5 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">
            نصوص الواجهة الرئيسية
          </h2>
        </div>
        <div className="grid gap-4 p-5">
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
        <div className="flex items-center gap-3 border-b border-border-subtle px-5 py-4">
          <span className="h-8 w-1.5 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">هدفنا</h2>
        </div>
        <div className="grid gap-4 p-5">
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

      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          حفظ المحتوى
        </Button>
      </div>
    </form>
  )
}
