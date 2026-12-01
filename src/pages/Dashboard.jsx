// src/pages/Dashboard.jsx
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import PageHeader from '../components/UI/PageHeader'
import Card, { KpiCard, StatCard } from '../components/UI/Card'
import Button from '../components/UI/Button'
import Icon from '../components/UI/Icon'
import { usePermissions } from '../hooks/usePermissions'
import { useAuth } from '../contexts/AuthContext'
import { getDashboardStats, getGlobalDashboard } from '../api/endpoints'
import { formatMoney, formatDate } from '../lib/format'
import toast from '../lib/toast'

const QUICK_ACTIONS = [
  { key: 'sale', label: 'عملية بيع', icon: 'cart', variant: 'primary', to: '/sales' },
  { key: 'stock', label: 'إضافة مخزون', icon: 'boxes', variant: 'success', to: '/stock' },
  { key: 'order', label: 'طلب يدوي', icon: 'pencil', variant: 'warning', to: '/orders' },
  { key: 'damage', label: 'تسجيل تلف', icon: 'alert', variant: 'danger', to: '/stock' },
  { key: 'debt', label: 'سداد دين', icon: 'hand', variant: 'ghost', to: '/debts', permission: 'canManageDebts' },
  { key: 'financials', label: 'التقارير المالية', icon: 'chart', variant: 'outline', to: '/financials', permission: 'canViewFinancials' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { can, isManager } = usePermissions()
  const { user, refreshUserData } = useAuth()

  const { data: statsData, refetch, isFetching } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => getDashboardStats(),
    refetchOnWindowFocus: true,
    staleTime: 0,
    retry: 1,
    gcTime: 0,
  })

  const { data: globalStats, refetch: refetchGlobal } = useQuery({
    queryKey: ['dashboard-global'],
    queryFn: () => getGlobalDashboard(),
    enabled: isManager && can('canViewGlobalDashboard'),
    refetchOnWindowFocus: true,
    staleTime: 0,
    gcTime: 0,
  })

  useEffect(() => {
    const refresh = async () => {
      await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      await refreshUserData()
    }
    refresh()
  }, [queryClient, refreshUserData])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
        refreshUserData()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [queryClient, refreshUserData])

  const handleHardRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
    await queryClient.invalidateQueries({ queryKey: ['dashboard-global'] })
    await refreshUserData()
    await refetch()
    if (isManager && can('canViewGlobalDashboard')) {
      await refetchGlobal()
    }
    toast.success('تم تحديث البيانات بنجاح')
  }

  const rawStats = statsData?.stats || {}
  const permissions = statsData?.permissions || {}
  const planType = statsData?.planType || permissions?.planName || user?.planType || 'basic'
  const expiresAt = statsData?.expiresAt || permissions?.planExpiry || user?.expiresAt
  const daysLeft = statsData?.daysLeft ?? permissions?.daysLeft ?? user?.daysLeft ?? 0
  const isExpired = statsData?.isExpired ?? permissions?.isExpired ?? user?.isExpired ?? false

  const s = {
    todayRevenue: Number(rawStats.today_revenue) || 0,
    todayProfit: Number(rawStats.today_profit) || 0,
    todaySales: Number(rawStats.today_sales) || 0,
    pendingOrders: Number(rawStats.pending_orders) || 0,
    totalDebts: Number(rawStats.total_debts) || 0,
    activeProducts: Number(rawStats.products_count) || 0,
    activeEmployees: Number(rawStats.employees_count) || 0,
    todayLosses: Number(rawStats.today_losses_cost) || 0,
    todayNetProfit: Number(rawStats.today_net_profit) || 0,
    todayGrossProfit: Number(rawStats.today_gross_profit) || 0,
    totalSalaries: Number(rawStats.total_salaries) || 0,
    todayLossesCount: Number(rawStats.today_losses) || 0,
    planType,
    expiresAt,
    daysLeft,
    isExpired,
    storeName: statsData?.storeName || user?.storeName || user?.store_name || '',
    permissions,
  }

  const visibleActions = QUICK_ACTIONS.filter((a) => !a.permission || can(a.permission))

  const planNameMap = {
    trial: 'تجريبي',
    basic: 'أساسي',
    medium: 'متوسط',
    premium: 'مميز',
    pro: 'احترافي',
    enterprise: 'مؤسسي',
  }
  const planName = planNameMap[s.planType] || s.planType

  return (
    <>
      <PageHeader
        title="لوحة التحكم"
        subtitle={s.storeName || 'المتجر الخاص بك'}
        icon="dashboard"
        action={
          <Button variant="outline" icon="refresh" onClick={handleHardRefresh} loading={isFetching}>
            تحديث البيانات
          </Button>
        }
      />

      {s.isExpired && (
        <Card className="p-4 bg-danger-soft border border-danger/40 mb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2">
              <Icon name="alert" size={20} className="text-danger mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-danger">اشتراكك منتهي</p>
                <p className="text-xs text-ink-2">
                  انتهت صلاحية اشتراكك في {formatDate(s.expiresAt)}
                </p>
              </div>
            </div>
            <Button variant="warning" onClick={() => navigate('/renew')}>تجديد الاشتراك</Button>
          </div>
        </Card>
      )}

      {!s.isExpired && s.expiresAt && (
        <Card className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border border-warning/40 bg-warning-soft mb-4">
          <div className="text-sm text-ink-2">
            <span>خطتك </span>
            <span className="font-semibold text-ink">{planName}</span>
            <span> تنتهي في {formatDate(s.expiresAt)}</span>
            {s.daysLeft > 0 ? (
              <span className="ms-2">— متبقي <span className={`font-semibold ${s.daysLeft <= 7 ? 'text-danger' : 'text-warning'}`}>{s.daysLeft}</span> يومًا</span>
            ) : (
              <span className="ms-2 font-semibold text-danger">— منتهية</span>
            )}
          </div>
          <Button variant="warning" onClick={() => navigate('/renew')}>تجديد الخطة</Button>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <KpiCard label="إيرادات اليوم" value={`${formatMoney(s.todayRevenue)} د.ت`} icon="money" iconBg="bg-accent-soft" iconColor="text-accent" trend={s.todaySales > 0 ? `${s.todaySales} عملية بيع` : null} />
        <KpiCard
          label="صافي ربح اليوم"
          value={`${formatMoney(s.todayNetProfit)} د.ت`}
          icon="circleDollar"
          iconBg="bg-success-soft"
          iconColor="text-success"
          trend={s.todayNetProfit > 0 ? 'ربح' : s.todayNetProfit < 0 ? 'خسارة' : null}
          trendColor={s.todayNetProfit > 0 ? 'text-success' : 'text-danger'}
        />
        <KpiCard
          label="الطلبات المعلقة"
          value={s.pendingOrders}
          icon="truck"
          iconBg="bg-warning-soft"
          iconColor="text-warning"
          trend={s.pendingOrders > 0 ? 'قيد المعالجة' : 'لا توجد طلبات'}
          trendColor={s.pendingOrders > 0 ? 'text-warning' : 'text-success'}
        />
        <KpiCard
          label="الديون المستحقة"
          value={`${formatMoney(s.totalDebts)} د.ت`}
          icon="fileInvoice"
          iconBg="bg-danger-soft"
          iconColor="text-danger"
          trend={s.totalDebts > 0 ? 'غير مدفوع' : 'مدفوع بالكامل'}
          trendColor={s.totalDebts > 0 ? 'text-danger' : 'text-success'}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="المنتجات النشطة" value={s.activeProducts} icon="box" iconBg="bg-info-soft" iconColor="text-info" />
        <StatCard label="الموظفون النشطون" value={s.activeEmployees} icon="users" iconBg="bg-accent-soft" iconColor="text-accent" />
        <StatCard label="خسائر اليوم" value={`${formatMoney(s.todayLosses)} د.ت`} icon="alert" iconBg="bg-danger-soft" iconColor="text-danger" />
        <StatCard label="إجمالي الرواتب" value={`${formatMoney(s.totalSalaries)} د.ت`} icon="wallet" iconBg="bg-sunken" iconColor="text-ink-2" />
      </div>

      <Card className="p-4 sm:p-6">
        <h3 className="text-sm sm:text-base font-medium text-ink mb-3">إجراءات سريعة</h3>
        <div className="flex flex-wrap gap-2">
          {visibleActions.map((a) => (
            <Button key={a.key} variant={a.variant} icon={a.icon} onClick={() => navigate(a.to)}>
              {a.label}
            </Button>
          ))}
        </div>
      </Card>

      {isManager && can('canViewGlobalDashboard') && globalStats && (
        <Card className="p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm sm:text-base font-medium text-ink">إحصائيات جميع المتاجر</h3>
            <span className="text-xs text-muted">{globalStats?.total?.stores_count || 0} متاجر</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <GlobalStat label="إجمالي الإيرادات" value={`${formatMoney(globalStats?.total?.total_revenue)} د.ت`} icon="money" color="text-accent" />
            <GlobalStat label="إجمالي الأرباح" value={`${formatMoney(globalStats?.total?.total_profit)} د.ت`} icon="chart" color="text-success" />
            <GlobalStat label="إجمالي المبيعات" value={globalStats?.total?.total_sales || 0} icon="cart" color="text-info" />
            <GlobalStat label="إجمالي الديون" value={`${formatMoney(globalStats?.total?.total_debts)} د.ت`} icon="hand" color="text-danger" />
          </div>
        </Card>
      )}
    </>
  )
}

function GlobalStat({ label, value, icon, color }) {
  return (
    <div className="p-3 bg-surface-2 rounded-md text-center">
      <Icon name={icon} size={18} className={`${color} block mb-1`} />
      <p className="text-xs text-muted">{label}</p>
      <p className="text-sm font-semibold text-ink mt-1">{value}</p>
    </div>
  )
}
