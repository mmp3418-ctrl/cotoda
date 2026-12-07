/**
 * Arabic → English sync helper for admin saves.
 * Dictionary first, then public translation endpoint, then safe fallback.
 */

const PHRASE_MAP: Array<[string, string]> = [
  ['كوتونيكس', 'Cottonix'],
  ['مصنع كوتونيكس لصناعة المناديل الفاخرة', 'Cottonix Luxury Tissue Manufacturing'],
  ['هدفنا في كوتونيكس', 'Our Goal at Cottonix'],
  ['مناديل وجه', 'Facial Tissues'],
  ['مناديل مطبخ', 'Kitchen Tissues'],
  ['مناديل جيب', 'Pocket Tissues'],
  ['عبوات ضيافة', 'Hospitality Packs'],
  ['رول', 'Roll'],
  ['علبة', 'Box'],
  ['كرتون', 'Carton'],
  ['عبوة', 'Pack'],
  ['قطعة', 'Piece'],
  ['ليبيا', 'Libya'],
  ['السبت - الخميس', 'Saturday - Thursday'],
  ['السبت — الخميس', 'Saturday — Thursday'],
  ['الجمعة', 'Friday'],
  ['مغلق', 'Closed'],
  ['المبيعات والطلبات', 'Sales & Orders'],
  ['خدمة العملاء', 'Customer Service'],
  ['واتساب الطلبات', 'Orders WhatsApp'],
  ['رقم استقبال الطلبات', 'Order Receiving Number'],
  ['إصدار فاخر', 'Signature Edition'],
  ['توريد الجملة', 'Wholesale & Bulk'],
  ['عناية منزلية', 'Home Essentials'],
  ['جودة معتمدة', 'Certified Purity'],
  ['مناديل وجه قطنية فائقة النعومة', 'Ultra-Soft Cotton Facial Tissues'],
  ['عبوات اقتصادية للشركات والفنادق', 'Bulk Packs for Hotels & Business'],
  ['رولات مناديل ومطبخ عالية الامتصاص', 'High-Absorbency Rolls & Kitchen'],
  ['تعقيم عالي ومعايير صحية دقيقة', 'Hygienic Standards & Pure Fiber'],
  [
    'طبقات متعددة بملمس حريري نقي للاستخدام اليومي.',
    'Multi-ply silky purity crafted for everyday comfort.',
  ],
  [
    'توريد منتظم بأسعار تنافسية وجودة ثابتة.',
    'Reliable bulk supply with consistent factory quality.',
  ],
  [
    'متانة فائقة وامتصاص سريع لكل احتياجات المنزل.',
    'Superior strength and fast absorption for daily living.',
  ],
  [
    'تصنيع حديث يجمع بين النقاء والأناقة.',
    'Modern manufacturing uniting purity and elegance.',
  ],
]

const WORD_MAP: Array<[RegExp, string]> = [
  [/مناديل ورقية/g, 'tissue paper'],
  [/مناديل/g, 'tissues'],
  [/نعومة فائقة/g, 'ultra softness'],
  [/فائقة النعومة/g, 'ultra-soft'],
  [/عالية الامتصاص/g, 'high-absorbency'],
  [/جودة/g, 'quality'],
  [/نقاء/g, 'purity'],
  [/صحية/g, 'hygienic'],
  [/فاخرة/g, 'luxury'],
  [/مصنع/g, 'factory'],
  [/فنادق/g, 'hotels'],
  [/شركات/g, 'businesses'],
  [/منازل/g, 'homes'],
  [/توريد سريع/g, 'fast supply'],
  [/مواصفات صحية/g, 'hygiene standards'],
  [/صباحاً|ص\b/g, 'AM'],
  [/مساءً|م\b/g, 'PM'],
]

function applyPhraseMap(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return ''
  for (const [from, to] of PHRASE_MAP) {
    if (trimmed === from) return to
  }
  return null
}

function applyWordMap(text: string): string {
  let out = text
  for (const [pattern, replacement] of WORD_MAP) {
    out = out.replace(pattern, replacement)
  }
  return out
}

function polishEnglish(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .trim()
}

async function fetchRemoteTranslation(text: string): Promise<string | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 6000)
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=ar|en`
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) return null
    const json = (await res.json()) as {
      responseData?: { translatedText?: string }
    }
    const translated = json.responseData?.translatedText?.trim()
    if (!translated) return null
    if (translated.toUpperCase().includes('MYMEMORY WARNING')) return null
    const arabicRatio =
      (translated.match(/[\u0600-\u06FF]/g) ?? []).length /
      Math.max(translated.length, 1)
    if (arabicRatio > 0.4) return null
    return polishEnglish(translated)
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

export async function translateArToEn(arabic: string): Promise<string> {
  const source = arabic.trim()
  if (!source) return ''

  const exact = applyPhraseMap(source)
  if (exact !== null) return exact

  const remote = await fetchRemoteTranslation(source)
  if (remote) return remote

  const mapped = polishEnglish(applyWordMap(source))
  if (mapped && mapped !== source) return mapped

  return source
}

export async function translateManyArToEn(values: string[]): Promise<string[]> {
  const results: string[] = []
  for (const value of values) {
    results.push(await translateArToEn(value))
  }
  return results
}
