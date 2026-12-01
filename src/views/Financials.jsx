"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Financials.jsx
import { useState } from 'react'
import PageHeader from '../components/UI/PageHeader'
import Card, { KpiCard, StatCard } from '../components/UI/Card'
import DataTable from '../components/UI/DataTable'
import Pagination from '../components/UI/Pagination'
import { Input } from '../components/UI/Field'
import Icon from '../components/UI/Icon'
import { getDailyFinancials, getFinancialSummary } from '../api/endpoints'
import { usePagination } from '../hooks/usePagination'
import { usePermissions } from '../hooks/usePermissions'
import { formatMoney, formatDate } from '../lib/format'
import { toErrorMessage } from '../lib/payload'

export default function Financials() {
  const { canViewFinancials } = usePermissions()
  const { page, limit, offset, goToPage } = usePagination(30)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const { data, isLoading, isError, error, refetch } = useAppQuery({
    queryKey: ['financials', limit, offset, startDate, endDate],
    queryFn: () => getDailyFinancials({ limit, offset, startDate: startDate || undefined, endDate: endDate || undefined }),
    enabled: canViewFinancials,
    retry: 1,
  })

  const { data: summary, isLoading: summaryLoading } = useAppQuery({
    queryKey: ['financial-summary', startDate, endDate],
    queryFn: () => getFinancialSummary({
      days: startDate || endDate ? undefined : 30,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    }),
    enabled: canViewFinancials,
    retry: 1,
  })

  if (!canViewFinancials) {
    return (
      <Card className="p-8 text-center text-sm text-ink-2">
        <Icon name="lock" size={28} className="mx-auto block mb-3 text-muted" />
        هذه الميزة غير متاحة في خطتك الحالية
        <br />
        <span className="text-xs text-muted">يرجى الترقية للوصول إلى التقارير المالية</span>
      </Card>
    )
  }

  const financials = data?.financials || []
  const total = data?.pagination?.total || 0
  const summaryData = summary?.summary || {}

  const safeSummary = {
    total_revenue: Number(summaryData.total_revenue) || 0,
    total_cost: Number(summaryData.total_cost) || 0,
    total_profit: Number(summaryData.total_profit) || 0,
    net_profit: Number(summaryData.net_profit) || 0,
    total_losses: Number(summaryData.total_losses) || 0,
    total_sales: Number(summaryData.total_sales) || 0,
    total_orders: Number(summaryData.total_orders) || 0,
    avg_profit: Number(summaryData.avg_profit) || 0,
    best_day: Number(summaryData.best_day) || 0,
    worst_day: Number(summaryData.worst_day) || 0,
  }

  const columns = [
    { key: 'date', header: 'التاريخ', align: 'left', render: (r) => formatDate(r.date) },
    { key: 'total_revenue', header: 'الإيرادات', numeric: true, render: (r) => `${formatMoney(r.total_revenue)} د.ت` },
    { key: 'total_cost', header: 'التكلفة', numeric: true, render: (r) => `${formatMoney(r.total_cost)} د.ت` },
    { key: 'total_profit', header: 'الربح الإجمالي', numeric: true, render: (r) => `${formatMoney(r.total_profit)} د.ت` },
    { key: 'total_losses', header: 'الخسائر', numeric: true, render: (r) => `${formatMoney(r.total_losses)} د.ت` },
    {
      key: 'net_profit',
      header: 'صافي الربح',
      numeric: true,
      render: (r) => {
        const val = Number(r.net_profit) || 0
        return <span className={val >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>{formatMoney(val)} د.ت</span>
      },
    },
    { key: 'sales_count', header: 'المبيعات', numeric: true, render: (r) => Number(r.sales_count) || 0 },
  ]

  if (isError) {
    return (
      <Card className="p-8 text-center">
        <Icon name="alert" size={26} className="mx-auto block mb-3 text-warning" />
        <p className="text-sm text-ink-2">حدث خطأ في تحميل البيانات المالية</p>
        <p className="text-xs text-muted mt-1">{toErrorMessage(error, 'يرجى المحاولة مرة أخرى')}</p>
        <button onClick={() => refetch()} className="mt-4 text-sm text-accent hover:underline">إعادة المحاولة</button>
      </Card>
    )
  }

  return (
    <>
      <PageHeader title="التقارير المالية" subtitle="إحصاءات يومية وشهرية وأرباح وخسائر" icon="chart-bar" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KpiCard label="إجمالي الإيرادات" value={`${formatMoney(safeSummary.total_revenue)} د.ت`} icon="money" iconBg="bg-accent-soft" iconColor="text-accent" />
        <KpiCard label="إجمالي الربح" value={`${formatMoney(safeSummary.total_profit)} د.ت`} icon="chart-bar" iconBg="bg-success-soft" iconColor="text-success" />
        <KpiCard label="صافي الربح" value={`${formatMoney(safeSummary.net_profit)} د.ت`} icon="circleDollar" iconBg="bg-accent-soft" iconColor="text-accent" />
        <KpiCard label="إجمالي المبيعات" value={safeSummary.total_sales} icon="cart" iconBg="bg-info-soft" iconColor="text-info" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="إجمالي الخسائر" value={`${formatMoney(safeSummary.total_losses)} د.ت`} icon="alert" iconBg="bg-danger-soft" iconColor="text-danger" />
        <StatCard label="متوسط الربح اليومي" value={`${formatMoney(safeSummary.avg_profit)} د.ت`} icon="calendar" iconBg="bg-warning-soft" iconColor="text-warning" />
        <StatCard label="أفضل يوم" value={`${formatMoney(safeSummary.best_day)} د.ت`} icon="trophy" iconBg="bg-success-soft" iconColor="text-success" />
        <StatCard label="أسوأ يوم" value={`${formatMoney(safeSummary.worst_day)} د.ت`} icon="chartSimple" iconBg="bg-danger-soft" iconColor="text-danger" />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <Input label="من تاريخ" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="max-w-xs" />
        <Input label="إلى تاريخ" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="max-w-xs" />
        {(startDate || endDate) && (
          <button
            onClick={() => { setStartDate(''); setEndDate('') }}
            className="inline-flex items-center gap-1 text-xs text-accent px-3 py-2 hover:underline"
          >
            <Icon name="x" size={12} /> إعادة تعيين
          </button>
        )}
      </div>

      <Card className="mt-4">
        <DataTable columns={columns} rows={financials} loading={isLoading || summaryLoading} emptyText="لا توجد بيانات مالية في هذه الفترة" />
        <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />
      </Card>
    </>
  )
}
