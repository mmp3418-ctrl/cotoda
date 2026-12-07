import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { ToastStack } from '@/components/ui/ToastStack'

const titles: Record<string, { title: string; subtitle?: string }> = {
  '/': {
    title: 'نظرة عامة',
    subtitle: 'ملخص سريع لحالة المنتجات والبطاقات والمحتوى والتواصل',
  },
  '/products': {
    title: 'إدارة المنتجات والأسعار',
    subtitle: 'أضف وعدّل منتجات المناديل، الأسعار، الصور والتوفر',
  },
  '/promos': {
    title: 'البطاقات الدعائية (4 بطاقات)',
    subtitle: 'إدارة بطاقات العرض الأربع في الصفحة الرئيسية مع الصور والنصوص',
  },
  '/content': {
    title: 'محتوى الصفحة الرئيسية وهدفنا',
    subtitle: 'صورة الخلفية، نصوص الواجهة، والرؤية والرسالة والقيم',
  },
  '/contact': {
    title: 'إعدادات التواصل ورقم استقبال الطلبات',
    subtitle: 'رقم واتساب الطلبات، الهواتف، العنوان وساعات العمل',
  },
}

export function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const meta = titles[pathname] ?? titles['/']

  return (
    <div className="flex min-h-screen min-w-0 overflow-x-hidden">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <Topbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenu={() => setOpen(true)}
        />
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
          <Outlet />
        </main>
      </div>
      <ToastStack />
    </div>
  )
}
