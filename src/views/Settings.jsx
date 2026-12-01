"use client";
// src/pages/Settings.jsx
import { useAuth } from '../contexts/AuthContext'
import { getActiveServer } from '../api/client'
import PageHeader from '../components/UI/PageHeader'
import Card from '../components/UI/Card'
import Icon from '../components/UI/Icon'
import Bidi from '../components/UI/Bidi'
import { formatDate } from '../lib/format'

export default function Settings() {
  const { user, permissions, serverStatus } = useAuth()

  const activeServer = getActiveServer()

  const userName = user?.fullName || user?.name || user?.full_name || '—'

  const userRole = user?.type || user?.role || '—'
  const roleLabels = {
    manager: 'مدير',
    employee: 'موظف',
    client: 'عميل',
  }
  const roleLabel = roleLabels[userRole] || userRole || '—'

  const phone = user?.phone || user?.Phone || user?.mobile || user?.telephone || '—'
  const email = user?.email || user?.Email || user?.mail || '—'

  const planType = permissions?.planName || user?.planType || user?.plan_type || 'basic'
  const planNames = {
    trial: 'تجريبي',
    basic: 'أساسي',
    medium: 'متوسط',
    premium: 'مميز',
    pro: 'احترافي',
  }
  const planLabel = planNames[planType] || planType

  const expiresAt = user?.expiresAt || user?.expires_at || permissions?.planExpiry

  const calculateDaysLeft = (expiry) => {
    if (!expiry) return 0
    try {
      const exp = new Date(expiry)
      const now = new Date()
      const diff = exp.getTime() - now.getTime()
      return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
    } catch {
      return 0
    }
  }
  const daysLeft = calculateDaysLeft(expiresAt)

  const connectionStatus = serverStatus === 'unavailable' ? 'غير متصل' : 'متصل'

  const storeName = user?.storeName || user?.store_name || '—'

  return (
    <>
      <PageHeader title="الإعدادات" subtitle="معلومات الحساب وحالة الخادم" icon="sliders" />

      <Card className="p-6 space-y-3 max-w-lg">
        <Row label="اسم المستخدم" value={userName} />
        <Row label="الدور" value={roleLabel} />
        <Row label="المتجر" value={storeName} />
        <Row label="رقم الهاتف" value={phone ? <Bidi text={phone} className="tabular" /> : '—'} />
        <Row label="البريد الإلكتروني" value={email ? <Bidi text={email} /> : '—'} />
        <Row label="الخطة" value={planLabel} />
        {expiresAt && (
          <Row label="تاريخ الانتهاء" value={formatDate(expiresAt)} />
        )}
        {daysLeft > 0 && (
          <Row
            label="المتبقي"
            value={`${daysLeft} يوم`}
            valueColor={daysLeft <= 7 ? 'text-danger' : 'text-success'}
          />
        )}
        <Row label="الخادم النشط" value={activeServer === 'primary' ? 'الخادم الرئيسي' : activeServer} />
        <Row
          label="حالة الاتصال"
          value={
            <span className="inline-flex items-center gap-1">
              <Icon name={serverStatus === 'unavailable' ? 'alert' : 'check'} size={14} className={serverStatus === 'unavailable' ? 'text-danger' : 'text-success'} />
              {connectionStatus}
            </span>
          }
          valueColor={serverStatus === 'unavailable' ? 'text-danger' : 'text-success'}
        />
      </Card>
    </>
  )
}

function Row({ label, value, valueColor = 'text-ink' }) {
  return (
    <div className="flex justify-between items-center gap-4 text-sm border-b border-rule-soft pb-2 last:border-0 last:pb-0">
      <span className="text-muted">{label}</span>
      <span className={`font-medium text-end ${valueColor}`}>{value || '—'}</span>
    </div>
  )
}
