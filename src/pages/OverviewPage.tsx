import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  Package,
  PanelsTopLeft,
  PhoneCall,
  Star,
} from 'lucide-react'
import { LoadingBlock, ErrorBlock } from '@/components/ui/StateBlock'
import { listProducts } from '@/services/productService'
import { listPromoBanners } from '@/services/promoService'
import { getSiteContent } from '@/services/contentService'
import { getContactSettings } from '@/services/contactService'
import { friendlyError } from '@/utils/errors'

interface Stats {
  products: number
  featured: number
  available: number
  activePromos: number
  whatsapp: string
  heroTitle: string
}

export function OverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [products, promos, content, contact] = await Promise.all([
        listProducts(),
        listPromoBanners(),
        getSiteContent(),
        getContactSettings(),
      ])
      setStats({
        products: products.length,
        featured: products.filter((p) => p.is_featured).length,
        available: products.filter((p) => p.in_stock).length,
        activePromos: promos.filter((p) => p.is_active).length,
        whatsapp: contact.order_whatsapp_display || contact.order_whatsapp_number,
        heroTitle: content.hero_title_ar,
      })
    } catch (err) {
      setError(friendlyError(err, 'تعذر تحميل النظرة العامة'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  if (loading) return <LoadingBlock />
  if (error || !stats)
    return <ErrorBlock message={error || 'حدث خطأ'} onRetry={() => void load()} />

  const cards = [
    {
      label: 'إجمالي المنتجات',
      value: String(stats.products),
      icon: Package,
      to: '/products',
    },
    {
      label: 'منتجات مميزة',
      value: String(stats.featured),
      icon: Star,
      to: '/products',
    },
    {
      label: 'بطاقات دعائية مفعّلة',
      value: `${stats.activePromos} / 4`,
      icon: PanelsTopLeft,
      to: '/promos',
      tabular: true,
    },
    {
      label: 'واتساب الطلبات',
      value: stats.whatsapp || '—',
      icon: PhoneCall,
      to: '/contact',
      tabular: true,
    },
  ]

  return (
    <div className="space-y-6">
      <section className="panel-surface reveal-up overflow-hidden">
        <div className="brand-bar h-1 w-full" />
        <div className="p-5 sm:p-6">
          <p className="text-xs font-bold tracking-wide text-brand">كوتونيكس</p>
          <h2 className="mt-2 text-xl font-extrabold text-obsidian sm:text-2xl">
            أهلاً بك في لوحة التحكم
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
            عنوان الواجهة الحالي:{' '}
            <span className="font-semibold text-charcoal">{stats.heroTitle}</span>
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <Link
            key={card.label}
            to={card.to}
            className="panel-surface reveal-up block p-5 transition duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-muted">{card.label}</p>
                <p
                  className={`mt-2 text-2xl font-extrabold text-obsidian ${
                    card.tabular ? 'tabular-nums' : ''
                  }`}
                >
                  {card.value}
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-lg bg-highlight text-brand">
                <card.icon className="size-5" />
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
        {[
          {
            to: '/products',
            icon: Package,
            title: 'المنتجات والأسعار',
            desc: 'إدارة الكتالوج، الصور، التوفر والأسعار بالدينار الليبي.',
          },
          {
            to: '/promos',
            icon: PanelsTopLeft,
            title: 'البطاقات الدعائية',
            desc: 'أربع بطاقات عرض للصفحة الرئيسية مع صور ونصوص عربية.',
          },
          {
            to: '/content',
            icon: FileText,
            title: 'محتوى الصفحة وهدفنا',
            desc: 'تحديث نصوص الواجهة الرئيسية والرؤية والرسالة والقيم.',
          },
          {
            to: '/contact',
            icon: PhoneCall,
            title: 'التواصل والطلبات',
            desc: 'رقم واتساب استقبال الطلبات، الهواتف، العنوان والخريطة.',
          },
        ].map((item, index) => (
          <Link
            key={item.to}
            to={item.to}
            className="panel-surface reveal-up flex flex-col gap-3 p-5 transition duration-200 hover:-translate-y-0.5"
            style={{ animationDelay: `${120 + index * 60}ms` }}
          >
            <span className="flex size-11 items-center justify-center rounded-lg bg-brand text-matte">
              <item.icon className="size-5" />
            </span>
            <h3 className="text-base font-extrabold text-obsidian">{item.title}</h3>
            <p className="text-sm leading-relaxed text-ink-soft">{item.desc}</p>
          </Link>
        ))}
      </section>
    </div>
  )
}
