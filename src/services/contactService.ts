import { supabase } from '@/lib/supabase'
import type { ContactSettings } from '@/types/database'
import { withRetry } from '@/utils/retry'

const CONTACT_ID = 'main'

function asError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message || fallback)
}

export async function getContactSettings(): Promise<ContactSettings> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('contact_settings')
      .select('*')
      .eq('id', CONTACT_ID)
      .maybeSingle()

    if (error) throw asError(error, 'تعذر تحميل إعدادات التواصل')
    if (!data) throw new Error('لم يتم العثور على إعدادات التواصل')
    return data as ContactSettings
  })
}

export async function updateContactSettings(
  patch: Partial<Omit<ContactSettings, 'id' | 'updated_at'>>,
): Promise<ContactSettings> {
  return withRetry(async () => {
    const { data, error } = await supabase
      .from('contact_settings')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', CONTACT_ID)
      .select('*')
      .single()

    if (error) throw asError(error, 'تعذر حفظ إعدادات التواصل')
    return data as ContactSettings
  })
}
