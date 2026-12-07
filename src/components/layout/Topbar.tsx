import { Menu, Moon, Sun } from 'lucide-react'
import { BrandLogo } from '@/components/BrandLogo'
import { useTheme } from '@/context/ThemeContext'

interface TopbarProps {
  title: string
  subtitle?: string
  onMenu: () => void
}

export function Topbar({ title, subtitle, onMenu }: TopbarProps) {
  const { theme, toggleTheme } = useTheme()

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface-elevated/90 backdrop-blur-md">
      <div className="flex items-start justify-between gap-2 px-3 py-3.5 sm:gap-3 sm:px-6 sm:py-4 lg:px-8">
        <div className="flex min-w-0 items-start gap-2 sm:gap-3">
          <button
            type="button"
            className="mt-0.5 rounded-md border border-border-subtle p-2 text-charcoal hover:bg-highlight lg:hidden"
            onClick={onMenu}
            aria-label="فتح القائمة"
          >
            <Menu className="size-5" />
          </button>
          <BrandLogo size="sm" className="mt-0.5 hidden sm:flex" />
          <div className="min-w-0">
            <h1 className="text-lg font-extrabold leading-tight text-obsidian sm:truncate sm:text-2xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-ink-soft sm:text-sm">
                {subtitle}
              </p>
            ) : null}
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border border-border-subtle bg-highlight/40 px-2.5 text-xs font-bold text-charcoal transition duration-200 hover:border-brand/50 sm:px-3"
          aria-label="تبديل المظهر"
          title={
            theme === 'dark'
              ? 'التبديل إلى حرير فاتح وذهبي'
              : 'التبديل إلى أسود مطفي وذهبي'
          }
        >
          {theme === 'dark' ? (
            <Sun className="size-4 text-brand-soft" />
          ) : (
            <Moon className="size-4 text-brand" />
          )}
          <span className="hidden sm:inline">
            {theme === 'dark' ? 'حرير فاتح وذهبي' : 'أسود مطفي وذهبي'}
          </span>
        </button>
      </div>
      <div className="h-1 w-full brand-bar" />
    </header>
  )
}
