import { createClient } from '@supabase/supabase-js'

const FALLBACK_URL = 'https://teaeiobicnzullnizczi.supabase.co'
const FALLBACK_KEY = 'sb_publishable_ua-aKP7MStfMf2VyuVMihA_kt9simt8'

export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL?.trim() || FALLBACK_URL

export const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || FALLBACK_KEY

export const STORAGE_BUCKET =
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET?.trim() || 'cottonix-media'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
})

export function publicStorageUrl(path: string): string {
  const clean = path.replace(/^\/+/, '')
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${clean}`
}
