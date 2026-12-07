import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { ProductFormModal } from '@/components/products/ProductFormModal'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  EmptyBlock,
  ErrorBlock,
  LoadingBlock,
} from '@/components/ui/StateBlock'
import { useToast } from '@/context/ToastContext'
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from '@/services/productService'
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductInsert,
} from '@/types/database'
import { friendlyError } from '@/utils/errors'
import {
  formatLyd,
  formatMinorAsInput,
  lydToMinor,
  minorToLyd,
  parseLydToMinor,
} from '@/utils/money'

export function ProductsPage() {
  const { push } = useToast()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({})
  const [priceSaving, setPriceSaving] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const rows = await listProducts()
      setProducts(rows)
      const drafts: Record<string, string> = {}
      for (const row of rows) {
        drafts[row.id] = formatMinorAsInput(lydToMinor(Number(row.price) || 0))
      }
      setPriceDrafts(drafts)
    } catch (err) {
      setError(friendlyError(err, 'تعذر تحميل المنتجات'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const categories = useMemo(() => {
    const fromData = products.map((p) => p.category_ar).filter(Boolean)
    return Array.from(new Set([...PRODUCT_CATEGORIES, ...fromData]))
  }, [products])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (category !== 'all' && p.category_ar !== category) return false
      if (!q) return true
      return (
        p.name_ar.toLowerCase().includes(q) ||
        p.category_ar.toLowerCase().includes(q) ||
        p.unit_ar.toLowerCase().includes(q)
      )
    })
  }, [products, query, category])

  async function handleSave(payload: ProductInsert, id?: string) {
    if (id) {
      await updateProduct(id, payload)
    } else {
      await createProduct(payload)
    }
    push('تم الحفظ بنجاح', 'success')
    await load()
  }

  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await deleteProduct(pendingDelete.id)
      push('تم حذف المنتج', 'success')
      setPendingDelete(null)
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر حذف المنتج'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function savePrice(product: Product) {
    const draft = priceDrafts[product.id]
    const minor = parseLydToMinor(draft)
    if (minor === null) {
      push('أدخل سعراً صالحاً', 'error')
      return
    }
    const next = minorToLyd(minor)
    if (next === Number(product.price)) return
    setPriceSaving(product.id)
    try {
      await updateProduct(product.id, { price: next })
      push('تم الحفظ بنجاح', 'success')
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر تحديث السعر'), 'error')
    } finally {
      setPriceSaving(null)
    }
  }

  async function toggleFlag(
    product: Product,
    key: 'is_featured' | 'in_stock',
  ) {
    try {
      await updateProduct(product.id, { [key]: !product[key] })
      push('تم الحفظ بنجاح', 'success')
      await load()
    } catch (err) {
      push(friendlyError(err, 'تعذر التحديث'), 'error')
    }
  }

  if (loading) return <LoadingBlock label="جاري تحميل المنتجات…" />
  if (error)
    return <ErrorBlock message={error} onRetry={() => void load()} />

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث بالاسم أو الفئة…"
              className="w-full rounded-md border border-border-subtle bg-surface-elevated py-2.5 pe-3 ps-10 text-sm text-charcoal placeholder:text-muted focus:border-brand focus:outline-none"
            />
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-md border border-border-subtle bg-surface-elevated px-3 py-2.5 text-sm text-charcoal focus:border-brand focus:outline-none sm:w-48"
          >
            <option value="all">كل الفئات</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <Button
          type="button"
          className="w-full sm:w-auto sm:self-end"
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="size-4" />
          منتج جديد
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyBlock
          title={products.length === 0 ? 'لا توجد منتجات بعد' : 'لا نتائج'}
          description={
            products.length === 0
              ? 'ابدأ بإضافة أول منتج مناديل مع السعر والصورة.'
              : 'جرّب تغيير البحث أو الفئة.'
          }
          action={
            products.length === 0 ? (
              <Button
                type="button"
                onClick={() => {
                  setEditing(null)
                  setModalOpen(true)
                }}
              >
                <Plus className="size-4" />
                إضافة منتج
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((product) => (
            <article
              key={product.id}
              className="panel-surface overflow-hidden p-4 sm:p-5 lg:p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="gold-frame mx-auto aspect-square w-full max-w-[8.5rem] shrink-0 overflow-hidden rounded-xl bg-surface-muted sm:mx-0 sm:max-w-[9.5rem]">
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs font-bold text-muted">
                      بدون صورة
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 text-center sm:text-start">
                      <h3 className="truncate text-base font-extrabold text-obsidian">
                        {product.name_ar}
                      </h3>
                      <p className="mt-1 text-sm text-ink-soft">
                        {product.category_ar}
                        {product.unit_ar ? ` · ${product.unit_ar}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 sm:justify-end">
                      <span
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          product.is_featured
                            ? 'bg-brand/20 text-brand'
                            : 'bg-highlight text-muted'
                        }`}
                      >
                        {product.is_featured ? 'مميز' : 'عادي'}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          product.in_stock
                            ? 'bg-success/15 text-success'
                            : 'bg-danger/15 text-danger'
                        }`}
                      >
                        {product.in_stock ? 'متوفر' : 'غير متوفر'}
                      </span>
                    </div>
                  </div>

                  {product.description_ar ? (
                    <p className="line-clamp-2 text-center text-sm text-ink-soft sm:text-start">
                      {product.description_ar}
                    </p>
                  ) : null}

                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-end justify-center gap-2 sm:justify-start">
                      <label className="block min-w-0 flex-1 sm:flex-none">
                        <span className="mb-1 block text-xs font-semibold text-muted">
                          السعر (د.ل)
                        </span>
                        <input
                          value={priceDrafts[product.id] ?? ''}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [product.id]: e.target.value,
                            }))
                          }
                          className="w-full min-w-[7.5rem] rounded-md border border-border-subtle bg-surface-elevated px-3 py-2 text-sm tabular-nums text-charcoal focus:border-brand focus:outline-none sm:w-32"
                          inputMode="decimal"
                        />
                      </label>
                      <Button
                        type="button"
                        variant="secondary"
                        className="flex-1 sm:flex-none"
                        loading={priceSaving === product.id}
                        onClick={() => void savePrice(product)}
                      >
                        تحديث السعر
                      </Button>
                      <p className="w-full pb-1 text-center text-xs text-muted tabular-nums sm:w-auto sm:pb-2 sm:text-start">
                        {formatLyd(Number(product.price) || 0)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                      <Button
                        type="button"
                        variant="secondary"
                        className="w-full sm:w-auto"
                        onClick={() => void toggleFlag(product, 'is_featured')}
                      >
                        {product.is_featured ? 'إلغاء التمييز' : 'تمييز'}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        className="w-full sm:w-auto"
                        onClick={() => void toggleFlag(product, 'in_stock')}
                      >
                        {product.in_stock ? 'غير متوفر' : 'متوفر'}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        className="w-full sm:w-auto"
                        onClick={() => {
                          setEditing(product)
                          setModalOpen(true)
                        }}
                      >
                        <Pencil className="size-4" />
                        تعديل
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="w-full text-danger sm:w-auto"
                        onClick={() => setPendingDelete(product)}
                      >
                        <Trash2 className="size-4" />
                        حذف
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProductFormModal
        open={modalOpen}
        product={editing}
        onClose={() => {
          setModalOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="حذف المنتج؟"
        description={`سيتم حذف «${pendingDelete?.name_ar ?? ''}» نهائياً. لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف المنتج"
        loading={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  )
}
