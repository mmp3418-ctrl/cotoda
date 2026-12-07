import { useEffect, useId, useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  SelectField,
  TextAreaField,
  TextField,
  ToggleField,
} from '@/components/ui/Field'
import { ImageDropzone } from '@/components/ui/ImageDropzone'
import { useToast } from '@/context/ToastContext'
import {
  removeProductImage,
  uploadProductImage,
} from '@/services/productService'
import { translateArToEn } from '@/services/translateService'
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductInsert,
} from '@/types/database'
import { friendlyError } from '@/utils/errors'
import {
  formatMinorAsInput,
  lydToMinor,
  minorToLyd,
  parseLydToMinor,
} from '@/utils/money'

interface ProductFormModalProps {
  open: boolean
  product: Product | null
  onClose: () => void
  onSubmit: (payload: ProductInsert, id?: string) => Promise<void>
}

interface FormState {
  name_ar: string
  category_ar: string
  custom_category: string
  unit_ar: string
  description_ar: string
  price: string
  image_url: string
  is_featured: boolean
  in_stock: boolean
  sort_order: string
}

const emptyForm = (): FormState => ({
  name_ar: '',
  category_ar: PRODUCT_CATEGORIES[0],
  custom_category: '',
  unit_ar: 'علبة',
  description_ar: '',
  price: '',
  image_url: '',
  is_featured: false,
  in_stock: true,
  sort_order: '0',
})

function fromProduct(product: Product): FormState {
  const known = PRODUCT_CATEGORIES.includes(
    product.category_ar as (typeof PRODUCT_CATEGORIES)[number],
  )
  return {
    name_ar: product.name_ar ?? '',
    category_ar: known ? product.category_ar : '__custom__',
    custom_category: known ? '' : product.category_ar,
    unit_ar: product.unit_ar ?? '',
    description_ar: product.description_ar ?? '',
    price: formatMinorAsInput(lydToMinor(Number(product.price) || 0)),
    image_url: product.image_url || '',
    is_featured: Boolean(product.is_featured),
    in_stock: Boolean(product.in_stock),
    sort_order: String(product.sort_order ?? 0),
  }
}

export function ProductFormModal({
  open,
  product,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const titleId = useId()
  const { push } = useToast()
  const [form, setForm] = useState<FormState>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    setForm(product ? fromProduct(product) : emptyForm())
    setErrors({})
    setUploadError(null)
    setUploading(false)
    setProgress(0)
  }, [open, product])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !uploading) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, saving, uploading, onClose])

  if (!open) return null

  function patch<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function handleImageSelect(file: File) {
    setUploadError(null)
    setUploading(true)
    setProgress(0)
    try {
      const url = await uploadProductImage(file, setProgress)
      if (form.image_url) {
        void removeProductImage(form.image_url)
      }
      patch('image_url', url)
      push('تم رفع الصورة', 'success')
    } catch (err) {
      setUploadError(friendlyError(err, 'تعذر رفع الصورة'))
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (saving || uploading) return

    const nextErrors: Record<string, string> = {}
    const name = form.name_ar.trim()
    const category =
      form.category_ar === '__custom__'
        ? form.custom_category.trim()
        : form.category_ar.trim()
    const unit = form.unit_ar.trim()
    const priceMinor = parseLydToMinor(form.price)
    const sortOrder = Number.parseInt(form.sort_order || '0', 10)

    if (!name) nextErrors.name_ar = 'اسم المنتج مطلوب'
    if (!category) nextErrors.category_ar = 'الفئة مطلوبة'
    if (!unit) nextErrors.unit_ar = 'الوحدة مطلوبة'
    if (priceMinor === null) nextErrors.price = 'أدخل سعراً صالحاً'
    if (!Number.isFinite(sortOrder) || sortOrder < 0) {
      nextErrors.sort_order = 'ترتيب غير صالح'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const [name_en, category_en, unit_en, description_en] = await Promise.all([
        translateArToEn(name),
        translateArToEn(category),
        translateArToEn(unit),
        translateArToEn(form.description_ar),
      ])

      const payload: ProductInsert = {
        name_ar: name,
        name_en: name_en || name,
        category_ar: category,
        category_en: category_en || category,
        unit_ar: unit,
        unit_en: unit_en || unit,
        description_ar: form.description_ar.trim(),
        description_en: description_en || form.description_ar.trim(),
        price: minorToLyd(priceMinor!),
        image_url: form.image_url || '',
        is_featured: form.is_featured,
        in_stock: form.in_stock,
        sort_order: sortOrder,
      }

      await onSubmit(payload, product?.id)
      onClose()
    } catch (err) {
      push(friendlyError(err, 'تعذر حفظ المنتج'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const categoryOptions = [
    ...PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c })),
    { value: '__custom__', label: 'فئة جديدة…' },
  ]

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-scrim/55 backdrop-blur-[2px]"
        aria-label="إغلاق"
        onClick={() => {
          if (!saving && !uploading) onClose()
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="panel-surface relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden sm:rounded-xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3.5 sm:px-5 sm:py-4">
          <h2 id={titleId} className="text-base font-extrabold text-obsidian sm:text-lg">
            {product ? 'تعديل المنتج' : 'إضافة منتج جديد'}
          </h2>
          <button
            type="button"
            className="rounded-md p-2 text-charcoal hover:bg-highlight"
            onClick={onClose}
            disabled={saving || uploading}
            aria-label="إغلاق"
          >
            <X className="size-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
          noValidate
        >
          <div className="space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
            <p className="rounded-lg border border-brand/25 bg-highlight px-3 py-2 text-xs font-medium text-ink-soft">
              أدخل البيانات بالعربية فقط — النسخة الإنجليزية تُحدَّث تلقائياً عند
              الحفظ.
            </p>

            <TextField
              label="اسم المنتج"
              value={form.name_ar}
              onChange={(e) => patch('name_ar', e.target.value)}
              error={errors.name_ar}
              placeholder="مثال: مناديل وجه ناعمة"
              autoFocus
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="الفئة"
                value={form.category_ar}
                onChange={(e) => patch('category_ar', e.target.value)}
                options={categoryOptions}
                error={
                  form.category_ar !== '__custom__'
                    ? errors.category_ar
                    : undefined
                }
              />
              {form.category_ar === '__custom__' ? (
                <TextField
                  label="اسم الفئة الجديدة"
                  value={form.custom_category}
                  onChange={(e) => patch('custom_category', e.target.value)}
                  error={errors.category_ar}
                  placeholder="اكتب الفئة بالعربية"
                />
              ) : (
                <TextField
                  label="الوحدة"
                  value={form.unit_ar}
                  onChange={(e) => patch('unit_ar', e.target.value)}
                  error={errors.unit_ar}
                  placeholder="علبة / كرتون / رول"
                />
              )}
            </div>

            {form.category_ar === '__custom__' ? (
              <TextField
                label="الوحدة"
                value={form.unit_ar}
                onChange={(e) => patch('unit_ar', e.target.value)}
                error={errors.unit_ar}
                placeholder="علبة / كرتون / رول"
              />
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="السعر (د.ل)"
                inputMode="decimal"
                className="tabular-nums"
                value={form.price}
                onChange={(e) => patch('price', e.target.value)}
                error={errors.price}
                placeholder="0"
              />
              <TextField
                label="ترتيب العرض"
                inputMode="numeric"
                className="tabular-nums"
                value={form.sort_order}
                onChange={(e) => patch('sort_order', e.target.value)}
                error={errors.sort_order}
              />
            </div>

            <TextAreaField
              label="الوصف"
              value={form.description_ar}
              onChange={(e) => patch('description_ar', e.target.value)}
              placeholder="وصف مختصر للمنتج…"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleField
                label="منتج مميز"
                checked={form.is_featured}
                onChange={(v) => patch('is_featured', v)}
              />
              <ToggleField
                label="متوفر"
                checked={form.in_stock}
                onChange={(v) => patch('in_stock', v)}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-charcoal">
                صورة المنتج
              </p>
              <ImageDropzone
                value={form.image_url || null}
                uploading={uploading}
                progress={progress}
                disabled={saving}
                error={uploadError}
                aspect="square"
                onSelect={(file) => void handleImageSelect(file)}
                onRemove={() => {
                  const prev = form.image_url
                  patch('image_url', '')
                  void removeProductImage(prev)
                }}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border-subtle px-4 py-4 sm:flex-row sm:flex-wrap sm:justify-end sm:px-5">
            <Button
              type="button"
              variant="secondary"
              className="w-full sm:w-auto"
              disabled={saving || uploading}
              onClick={onClose}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto"
              loading={saving}
              disabled={uploading}
            >
              حفظ المنتج
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
