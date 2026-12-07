import { useCallback, useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { ErrorBlock, LoadingBlock } from '@/components/ui/StateBlock'
import { useToast } from '@/context/ToastContext'
import {
  getContactSettings,
  updateContactSettings,
} from '@/services/contactService'
import { translateArToEn } from '@/services/translateService'
import type {
  ContactSettings,
  PhoneNumberEntry,
  WhatsAppNumberEntry,
} from '@/types/database'
import { friendlyError } from '@/utils/errors'
import { createLocalId, normalizeWaLinkNumber } from '@/utils/id'

interface WaFormRow {
  key: string
  number: string
  label_ar: string
  intl: string
}

interface PhoneFormRow {
  key: string
  number: string
  label_ar: string
}

interface ContactForm {
  order_whatsapp_number: string
  order_whatsapp_display: string
  whatsapp_numbers: WaFormRow[]
  phone_numbers: PhoneFormRow[]
  address_ar: string
  map_url: string
  working_hours_ar: string
  facebook_url: string
}

function toForm(data: ContactSettings): ContactForm {
  return {
    order_whatsapp_number: data.order_whatsapp_number ?? '',
    order_whatsapp_display: data.order_whatsapp_display ?? '',
    whatsapp_numbers: (data.whatsapp_numbers ?? []).map((item, index) => ({
      key: createLocalId(`wa-${index}`),
      number: item.number ?? '',
      label_ar: item.label_ar ?? '',
      intl: item.intl ?? '',
    })),
    phone_numbers: (data.phone_numbers ?? []).map((item, index) => ({
      key: createLocalId(`ph-${index}`),
      number: item.number ?? '',
      label_ar: item.label_ar ?? '',
    })),
    address_ar: data.address_ar ?? '',
    map_url: data.map_url ?? '',
    working_hours_ar: data.working_hours_ar ?? '',
    facebook_url: data.facebook_url ?? '',
  }
}

export function ContactPage() {
  const { push } = useToast()
  const [form, setForm] = useState<ContactForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getContactSettings()
      setForm(toForm(data))
    } catch (err) {
      setError(friendlyError(err, 'تعذر تحميل إعدادات التواصل'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function patch<K extends keyof ContactForm>(key: K, value: ContactForm[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form || saving) return
    setSaving(true)
    try {
      const orderIntl =
        normalizeWaLinkNumber(form.order_whatsapp_number) ||
        normalizeWaLinkNumber(form.order_whatsapp_display)

      const whatsapp_numbers: WhatsAppNumberEntry[] = []
      for (const row of form.whatsapp_numbers) {
        const label_ar = row.label_ar.trim()
        const number = row.number.trim()
        if (!label_ar && !number) continue
        const intl =
          normalizeWaLinkNumber(row.intl) ||
          normalizeWaLinkNumber(number) ||
          orderIntl
        const label_en = (await translateArToEn(label_ar)) || label_ar
        whatsapp_numbers.push({
          intl,
          number,
          label_ar,
          label_en,
        })
      }

      const phone_numbers: PhoneNumberEntry[] = []
      for (const row of form.phone_numbers) {
        const label_ar = row.label_ar.trim()
        const number = row.number.trim()
        if (!label_ar && !number) continue
        const label_en = (await translateArToEn(label_ar)) || label_ar
        phone_numbers.push({ number, label_ar, label_en })
      }

      const [address_en, working_hours_en] = await Promise.all([
        translateArToEn(form.address_ar),
        translateArToEn(form.working_hours_ar),
      ])

      await updateContactSettings({
        order_whatsapp_number: orderIntl,
        order_whatsapp_display:
          form.order_whatsapp_display.trim() || form.order_whatsapp_number.trim(),
        whatsapp_numbers,
        phone_numbers,
        address_ar: form.address_ar.trim(),
        address_en: address_en || form.address_ar.trim(),
        map_url: form.map_url.trim(),
        working_hours_ar: form.working_hours_ar.trim(),
        working_hours_en: working_hours_en || form.working_hours_ar.trim(),
        facebook_url: form.facebook_url.trim(),
      })
      push('تم الحفظ بنجاح', 'success')
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر حفظ الإعدادات'), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingBlock label="جاري تحميل إعدادات التواصل…" />
  if (error || !form)
    return (
      <ErrorBlock
        message={error || 'تعذر تحميل الإعدادات'}
        onRetry={() => void load()}
      />
    )

  return (
    <form onSubmit={handleSave} className="space-y-4 sm:space-y-6" noValidate>
      <section className="panel-surface overflow-hidden border-brand/40">
        <div className="brand-bar h-1 w-full" />
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <span className="h-8 w-1.5 shrink-0 rounded-full accent-rail" />
          <div className="min-w-0">
            <h2 className="text-base font-extrabold text-obsidian">
              رقم واتساب استقبال الطلبات
            </h2>
            <p className="mt-0.5 text-xs text-ink-soft">
              الرقم الذي يستقبل طلبات المتجر مباشرة
            </p>
          </div>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:p-6">
          <TextField
            label="الرقم الدولي (للتوجيه)"
            value={form.order_whatsapp_number}
            onChange={(e) => patch('order_whatsapp_number', e.target.value)}
            placeholder="2189xxxxxxxx"
            className="tabular-nums"
            hint="يُفضّل بصيغة دولية بدون + مثل 21891…"
          />
          <TextField
            label="الرقم المعروض للزائر"
            value={form.order_whatsapp_display}
            onChange={(e) => patch('order_whatsapp_display', e.target.value)}
            placeholder="091-0000000"
            className="tabular-nums"
          />
        </div>
      </section>

      <section className="panel-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-1.5 rounded-full accent-rail" />
            <h2 className="text-base font-extrabold text-obsidian">
              أرقام واتساب إضافية
            </h2>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              patch('whatsapp_numbers', [
                ...form.whatsapp_numbers,
                {
                  key: createLocalId('wa'),
                  number: '',
                  label_ar: '',
                  intl: '',
                },
              ])
            }
          >
            <Plus className="size-4" />
            إضافة واتساب
          </Button>
        </div>
        <div className="space-y-4 p-4 sm:p-5 lg:p-6">
          {form.whatsapp_numbers.length === 0 ? (
            <p className="text-sm text-muted">لا توجد أرقام واتساب إضافية.</p>
          ) : (
            form.whatsapp_numbers.map((row, index) => (
              <div
                key={row.key}
                className="grid gap-3 rounded-xl border border-border-subtle bg-highlight/30 p-4 sm:grid-cols-[1fr_1fr_1fr_auto]"
              >
                <TextField
                  label="التسمية"
                  value={row.label_ar}
                  onChange={(e) => {
                    const next = [...form.whatsapp_numbers]
                    next[index] = { ...row, label_ar: e.target.value }
                    patch('whatsapp_numbers', next)
                  }}
                  placeholder="المبيعات والطلبات"
                />
                <TextField
                  label="الرقم المعروض"
                  value={row.number}
                  onChange={(e) => {
                    const next = [...form.whatsapp_numbers]
                    next[index] = { ...row, number: e.target.value }
                    patch('whatsapp_numbers', next)
                  }}
                  className="tabular-nums"
                  placeholder="091-0000000"
                />
                <TextField
                  label="الرقم الدولي"
                  value={row.intl}
                  onChange={(e) => {
                    const next = [...form.whatsapp_numbers]
                    next[index] = { ...row, intl: e.target.value }
                    patch('whatsapp_numbers', next)
                  }}
                  className="tabular-nums"
                  placeholder="21891…"
                />
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-danger"
                    onClick={() =>
                      patch(
                        'whatsapp_numbers',
                        form.whatsapp_numbers.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 className="size-4" />
                    حذف
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="panel-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-1.5 rounded-full accent-rail" />
            <h2 className="text-base font-extrabold text-obsidian">
              أرقام الهاتف المباشرة
            </h2>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              patch('phone_numbers', [
                ...form.phone_numbers,
                { key: createLocalId('ph'), number: '', label_ar: '' },
              ])
            }
          >
            <Plus className="size-4" />
            إضافة هاتف
          </Button>
        </div>
        <div className="space-y-4 p-4 sm:p-5 lg:p-6">
          {form.phone_numbers.length === 0 ? (
            <p className="text-sm text-muted">لا توجد أرقام هاتف.</p>
          ) : (
            form.phone_numbers.map((row, index) => (
              <div
                key={row.key}
                className="grid gap-3 rounded-xl border border-border-subtle bg-highlight/30 p-4 sm:grid-cols-[1fr_1fr_auto]"
              >
                <TextField
                  label="التسمية"
                  value={row.label_ar}
                  onChange={(e) => {
                    const next = [...form.phone_numbers]
                    next[index] = { ...row, label_ar: e.target.value }
                    patch('phone_numbers', next)
                  }}
                  placeholder="خدمة العملاء"
                />
                <TextField
                  label="رقم الهاتف"
                  value={row.number}
                  onChange={(e) => {
                    const next = [...form.phone_numbers]
                    next[index] = { ...row, number: e.target.value }
                    patch('phone_numbers', next)
                  }}
                  className="tabular-nums"
                  placeholder="092-0000000"
                />
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-danger"
                    onClick={() =>
                      patch(
                        'phone_numbers',
                        form.phone_numbers.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 className="size-4" />
                    حذف
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="panel-surface overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <span className="h-8 w-1.5 rounded-full accent-rail" />
          <h2 className="text-base font-extrabold text-obsidian">
            الموقع وساعات العمل
          </h2>
        </div>
        <div className="grid gap-4 p-4 sm:p-5 lg:p-6">
          <TextField
            label="العنوان"
            value={form.address_ar}
            onChange={(e) => patch('address_ar', e.target.value)}
            placeholder="المدينة — ليبيا"
          />
          <TextField
            label="رابط خرائط جوجل"
            value={form.map_url}
            onChange={(e) => patch('map_url', e.target.value)}
            placeholder="https://maps.google.com/…"
            dir="ltr"
            className="text-start font-[family-name:var(--font-latin)]"
          />
          <TextField
            label="ساعات العمل"
            value={form.working_hours_ar}
            onChange={(e) => patch('working_hours_ar', e.target.value)}
            placeholder="السبت - الخميس: 8:30 صباحاً - 6:00 مساءً"
          />
          <TextField
            label="رابط صفحة فيسبوك"
            value={form.facebook_url}
            onChange={(e) => patch('facebook_url', e.target.value)}
            placeholder="https://facebook.com/…"
            dir="ltr"
            className="text-start font-[family-name:var(--font-latin)]"
          />
        </div>
      </section>

      <div className="flex justify-stretch sm:justify-end">
        <Button
          type="submit"
          className="w-full sm:w-auto"
          loading={saving}
        >
          حفظ إعدادات التواصل
        </Button>
      </div>
    </form>
  )
}

