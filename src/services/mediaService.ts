import { STORAGE_BUCKET, publicStorageUrl, supabase } from '@/lib/supabase'

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
])

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

function asError(error: { message: string } | null, fallback: string): Error {
  return new Error(error?.message || fallback)
}

export async function uploadMediaImage(
  file: File,
  folder: string,
  onProgress?: (progress: number) => void,
): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type) && !file.type.startsWith('image/')) {
    throw new Error('صيغة الصورة غير مدعومة')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('حجم الصورة يتجاوز 5 ميغابايت')
  }

  onProgress?.(8)
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '') || 'media'
  const path = `${cleanFolder}/${crypto.randomUUID()}.${ext}`
  onProgress?.(25)

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'image/jpeg',
  })

  if (error) throw asError(error, 'تعذر رفع الصورة')

  onProgress?.(85)
  const url = publicStorageUrl(path)
  onProgress?.(100)
  return url
}

export async function removeMediaImage(imageUrl: string | null | undefined) {
  if (!imageUrl) return
  try {
    const marker = `/object/public/${STORAGE_BUCKET}/`
    const idx = imageUrl.indexOf(marker)
    if (idx < 0) return
    const path = decodeURIComponent(imageUrl.slice(idx + marker.length))
    if (!path) return
    await supabase.storage.from(STORAGE_BUCKET).remove([path])
  } catch {
    /* best-effort cleanup */
  }
}
