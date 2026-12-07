import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  PhoneCall,
  Package,
  PanelsTopLeft,
  X,
} from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'نظرة عامة', end: true },
  { to: '/products', icon: Package, label: 'المنتجات والأسعار' },
  { to: '/promos', icon: PanelsTopLeft, label: 'البطاقات الدعائية' },
  { to: '/content', icon: FileText, label: 'محتوى الصفحة' },
  { to: '/contact', icon: PhoneCall, label: 'التواصل والطلبات' },
]

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-scrim/45 transition duration-200 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-[18rem] flex-col border-e border-border-subtle bg-surface-elevated transition duration-200 lg:static lg:translate-x-0 ${
          open
            ? 'translate-x-0'
            : 'max-lg:-translate-x-full max-lg:rtl:translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <BrandLogo size="md" showWordmark className="min-w-0 flex-1" />
          <button
            type="button"
            className="shrink-0 rounded-md p-2 text-charcoal hover:bg-highlight lg:hidden"
            onClick={onClose}
            aria-label="إغلاق القائمة"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 p-3">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-bold transition duration-200 ${
                  isActive
                    ? 'bg-gradient-to-l from-brand/20 via-brand-soft/10 to-transparent text-obsidian'
                    : 'text-ink-soft hover:bg-highlight hover:text-charcoal'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex size-9 items-center justify-center rounded-md transition duration-200 ${
                      isActive
                        ? 'bg-brand text-matte shadow-sm'
                        : 'bg-highlight text-charcoal'
                    }`}
                  >
                    <link.icon className="size-5" strokeWidth={2} />
                  </span>
                  <span className="truncate leading-snug">{link.label}</span>
                  {isActive ? (
                    <span className="ms-auto h-8 w-1 rounded-full accent-rail" />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border-subtle p-4">
          <div className="rounded-lg border border-border-subtle bg-highlight/50 px-3 py-2.5">
            <p className="text-[11px] font-bold tracking-wide text-muted">
              مصنع كوتونيكس
            </p>
            <p className="mt-1 text-xs font-semibold text-success">
              جاهز للتحديثات
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
