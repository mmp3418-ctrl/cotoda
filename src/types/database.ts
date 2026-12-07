export interface Product {
  id: string
  name_ar: string
  name_en: string
  category_ar: string
  category_en: string
  description_ar: string
  description_en: string
  /** Numeric LYD amount with 2 decimal places. */
  price: number
  unit_ar: string
  unit_en: string
  image_url: string
  is_featured: boolean
  in_stock: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export type ProductInsert = Omit<Product, 'id' | 'created_at' | 'updated_at'> & {
  id?: string
}

export type ProductUpdate = Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>

export interface SiteContent {
  id: string
  hero_badge_ar: string
  hero_badge_en: string
  hero_title_ar: string
  hero_title_en: string
  hero_subtitle_ar: string
  hero_subtitle_en: string
  hero_bg_url: string
  goal_title_ar: string
  goal_title_en: string
  goal_mission_ar: string
  goal_mission_en: string
  goal_vision_ar: string
  goal_vision_en: string
  goal_values_ar: string
  goal_values_en: string
  updated_at: string
}

export interface WhatsAppNumberEntry {
  intl: string
  number: string
  label_ar: string
  label_en: string
}

export interface PhoneNumberEntry {
  number: string
  label_ar: string
  label_en: string
}

export interface ContactSettings {
  id: string
  order_whatsapp_number: string
  order_whatsapp_display: string
  whatsapp_numbers: WhatsAppNumberEntry[]
  phone_numbers: PhoneNumberEntry[]
  address_ar: string
  address_en: string
  map_url: string
  working_hours_ar: string
  working_hours_en: string
  facebook_url: string
  updated_at: string
}

export interface PromoBanner {
  id: string
  slot_order: number
  badge_ar: string
  badge_en: string
  title_ar: string
  title_en: string
  subtitle_ar: string
  subtitle_en: string
  image_url: string
  is_active: boolean
  updated_at: string
}

export type PromoBannerUpdate = Partial<
  Omit<PromoBanner, 'id' | 'slot_order' | 'updated_at'>
>

export const PRODUCT_CATEGORIES = [
  'مناديل وجه',
  'رول',
  'مناديل مطبخ',
  'مناديل جيب',
  'عبوات ضيافة',
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export const PROMO_SLOT_LABELS: Record<string, string> = {
  'promo-1': 'البطاقة الأولى',
  'promo-2': 'البطاقة الثانية',
  'promo-3': 'البطاقة الثالثة',
  'promo-4': 'البطاقة الرابعة',
}
