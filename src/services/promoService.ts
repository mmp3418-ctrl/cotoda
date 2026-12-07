import { supabase } from '@/lib/supabase'
import { removeMediaImage, uploadMediaImage } from '@/services/mediaService'
import type { PromoBanner, PromoBannerUpdate } from '@/types/database'
import { withRetry } from '@/utils/retry'

export const PROMO_SLOT_IDS = [
  'promo-1',
  'promo-2',
  'promo-3',
  'promo-4',
] as const

function asError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message || fallback)
}

export async function listPromoBanners(): Promise<PromoBanner[]> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('promo_banners')
      .select('*')
      .order('slot_order', { ascending: true })

    if (error) throw asError(error, 'تعذر تحميل البطاقات الدعائية')
    return (data ?? []) as PromoBanner[]
  })
}

export async function updatePromoBanner(
  id: string,
  patch: PromoBannerUpdate,
): Promise<PromoBanner> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('promo_banners')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw asError(error, 'تعذر حفظ البطاقة الدعائية')
    return data as PromoBanner
  })
}

export async function uploadPromoImage(
  file: File,
  onProgress?: (progress: number) => void,
): Promise<string> {
  return uploadMediaImage(file, 'promos', onProgress)
}

export async function removePromoImage(imageUrl: string | null | undefined) {
  return removeMediaImage(imageUrl)
}
