"use client";
import { Link } from '@/lib/router'
import Icon from '../components/UI/Icon'

export default function NotFound() {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-canvas gap-3 p-6">
      <p className="text-6xl font-bold text-rule tabular">404</p>
      <p className="text-sm text-ink-2">الصفحة غير موجودة</p>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline"
      >
        <Icon name="dashboard" size={15} /> العودة إلى لوحة التحكم
      </Link>
    </div>
  )
}
