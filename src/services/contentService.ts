import { supabase } from '@/lib/supabase'
import type { SiteContent } from '@/types/database'
import { withRetry } from '@/utils/retry'

const CONTENT_ID = 'main'

function asError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message || fallback)
}

export async function getSiteContent(): Promise<SiteContent> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('site_content')
      .select('*')
      .eq('id', CONTENT_ID)
      .maybeSingle()

    if (error) throw asError(error, 'تعذر تحميل محتوى الصفحة')
    if (!data) throw new Error('لم يتم العثور على محتوى الصفحة')
    return data as SiteContent
  })
}

export async function updateSiteContent(
  patch: Partial<Omit<SiteContent, 'id' | 'updated_at'>>,
): Promise<SiteContent> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('site_content')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', CONTENT_ID)
      .select('*')
      .single()

    if (error) throw asError(error, 'تعذر حفظ المحتوى')
    return data as SiteContent
  })
}
