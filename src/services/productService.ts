import { supabase } from '@/lib/supabase'
import { removeMediaImage, uploadMediaImage } from '@/services/mediaService'
import type { Product, ProductInsert, ProductUpdate } from '@/types/database'
import { withRetry } from '@/utils/retry'

function asError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message || fallback)
}

export async function listProducts(): Promise<Product[]> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) throw asError(error, 'تعذر تحميل المنتجات')
    return (data ?? []) as Product[]
  })
}

export async function createProduct(input: ProductInsert): Promise<Product> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('products')
      .insert(input)
      .select('*')
      .single()

    if (error) throw asError(error, 'تعذر إضافة المنتج')
    return data as Product
  })
}

export async function updateProduct(
  id: string,
  patch: ProductUpdate,
): Promise<Product> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('products')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw asError(error, 'تعذر تحديث المنتج')
    return data as Product
  })
}

export async function deleteProduct(id: string): Promise<void> {
  return withRetry(async () => {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw asError(error, 'تعذر حذف المنتج')
  })
}

export async function uploadProductImage(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<string> {
  return uploadMediaImage(file, 'products', onProgress)
}

export async function removeProductImage(imageUrl: string | null | undefined) {
  return removeMediaImage(imageUrl)
}
