"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Debts.jsx
import { useState } from 'react'
import { queryClient } from "@/lib/queryClient";
import PageHeader from '../components/UI/PageHeader'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import DataTable from '../components/UI/DataTable'
import Pagination from '../components/UI/Pagination'
import Modal from '../components/UI/Modal'
import { Input } from '../components/UI/Field'
import Icon from '../components/UI/Icon'
import toast from '../lib/toast'
import { getDebts, createDebt, updateDebt, deleteDebt, payDebt, exportDebts } from '../api/endpoints'
import { usePagination } from '../hooks/usePagination'
import { usePermissions } from '../hooks/usePermissions'
import { formatMoney, formatDate } from '../lib/format'
import { DEBT_STATUS_STYLE } from '../lib/constants'
import { withDefaults, toErrorMessage } from '../lib/payload'

const EMPTY_FORM = { customer_name: '', customer_phone: '', total_amount: '', due_date: '', notes: '' }

export default function Debts() {
  const { canManageDebts } = usePermissions()
  const { page, limit, offset, goToPage } = usePagination(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [payModal, setPayModal] = useState(null)
  const [payAmount, setPayAmount] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  
  const { data, isLoading, isError, error, refetch } = useAppQuery({
    queryKey: ['debts', limit, offset, statusFilter, search],
    queryFn: () => getDebts({ limit, offset, status: statusFilter || undefined, customer_name: search || undefined }),
    enabled: canManageDebts,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['debts'] })

  const createMut = useAppMutation({
    mutationFn: createDebt,
    onSuccess: () => { toast.success('تمت إضافة الدين'); invalidate(); closeModal() },
    onError: (e) => toast.error(toErrorMessage(e, 'فشلت العملية')),
  })

  const updateMut = useAppMutation({
    mutationFn: ({ id, data }) => updateDebt(id, data),
    onSuccess: () => { toast.success('تم تحديث الدين'); invalidate(); closeModal() },
    onError: (e) => toast.error(toErrorMessage(e, 'فشلت العملية')),
  })

  const deleteMut = useAppMutation({
    mutationFn: deleteDebt,
    onSuccess: () => { toast.success('تم حذف الدين'); invalidate() },
    onError: (e) => toast.error(toErrorMessage(e, 'فشلت العملية')),
  })

  const payMut = useAppMutation({
    mutationFn: ({ id, amount }) => payDebt(id, amount),
    onSuccess: () => { toast.success('تم تسجيل السداد'); invalidate(); setPayModal(null); setPayAmount('') },
    onError: (e) => toast.error(toErrorMessage(e, 'فشل تسجيل السداد')),
  })

  const exportMut = useAppMutation({
    mutationFn: exportDebts,
    onSuccess: () => toast.success('تم تصدير الديون (Excel)'),
    onError: (e) => toast.error(toErrorMessage(e, 'فشل التصدير')),
  })

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true) }

  const openEdit = (d) => {
    setEditing(d)
    setForm({
      customer_name: d.customer_name || '',
      customer_phone: d.customer_phone || '',
      total_amount: String(d.total_amount ?? ''),
      due_date: d.due_date ? d.due_date.split('T')[0] : '',
      notes: d.notes || '',
    })
    setModalOpen(true)
  }

  const closeModal = () => { setModalOpen(false); setEditing(null); setForm(EMPTY_FORM) }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.customer_name.trim()) { toast.error('اسم العميل مطلوب'); return }
    if (!form.total_amount || Number(form.total_amount) <= 0) { toast.error('المبلغ مطلوب'); return }
    const payload = withDefaults(
      {
        customer_name: form.customer_name,
        customer_phone: form.customer_phone,
        total_amount: Number(form.total_amount),
        due_date: form.due_date,
        notes: form.notes,
      },
      { customer_phone: '', due_date: '', notes: '' }
    )
    if (editing) updateMut.mutate({ id: editing.id, data: payload })
    else createMut.mutate(payload)
  }

  const handlePay = (e) => {
    e.preventDefault()
    const amount = Number(payAmount)
    if (!amount || amount <= 0) { toast.error('أدخل مبلغ السداد'); return }
    const remaining = Number(payModal.total_amount || 0) - Number(payModal.amount_paid || 0)
    if (amount > remaining) { toast.error('المبلغ أكبر من المتبقي'); return }
    payMut.mutate({ id: payModal.id, amount })
  }

  if (!canManageDebts) {
    return <Card className="p-8 text-center text-sm text-ink-2">لا تملك صلاحية الوصول إلى إدارة الديون</Card>
  }

  const debts = data?.debts || []
  const total = data?.total ?? debts.length

  const columns = [
    { key: 'customer_name', header: 'العميل' },
    { key: 'customer_phone', header: 'الهاتف', render: (r) => r.customer_phone || '—' },
    { key: 'total_amount', header: 'المبلغ', numeric: true, render: (r) => `${formatMoney(r.total_amount)} د.ت` },
    { key: 'amount_paid', header: 'المدفوع', numeric: true, render: (r) => `${formatMoney(r.amount_paid)} د.ت` },
    {
      key: 'remaining_balance',
      header: 'المتبقي',
      numeric: true,
      render: (r) => {
        const remaining = Number(r.total_amount || 0) - Number(r.amount_paid || 0)
        return <span className={remaining > 0 ? 'text-danger font-semibold' : 'text-success font-semibold'}>{formatMoney(remaining)} د.ت</span>
      },
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (r) => (
        <span className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-medium ${DEBT_STATUS_STYLE[r.status] || DEBT_STATUS_STYLE.active}`}>
          {r.status}
        </span>
      ),
    },
    { key: 'due_date', header: 'تاريخ الاستحقاق', render: (r) => r.due_date ? formatDate(r.due_date) : '—' },
    {
      key: 'actions',
      header: '',
      render: (r) => {
        const remaining = Number(r.total_amount || 0) - Number(r.amount_paid || 0)
        return (
          <div className="flex items-center gap-1">
            {remaining > 0 && r.status !== 'paid' && (
              <button
                onClick={() => { setPayModal(r); setPayAmount('') }}
                aria-label="سداد"
                title="سداد"
                className="text-success hover:text-success-700 rounded-md p-1.5 hover:bg-sunken transition-colors"
              >
                <Icon name="money" size={16} />
              </button>
            )}
            <button onClick={() => openEdit(r)} aria-label="تعديل" title="تعديل" className="text-ink-2 hover:text-accent rounded-md p-1.5 hover:bg-sunken transition-colors">
              <Icon name="pencil" size={16} />
            </button>
            <button
              onClick={() => { if (confirm(`هل أنت متأكد من حذف الدين؟`)) deleteMut.mutate(r.id) }}
              aria-label="حذف"
              title="حذف"
              className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors"
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        )
      },
    },
  ]

  return (
    <>
      <PageHeader
        title="الديون"
        subtitle="إدارة ديون العملاء والسداد"
        icon="hand-coins"
        action={
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" icon="download" onClick={() => exportMut.mutate()} loading={exportMut.isPending}>تصدير</Button>
            <Button icon="plus" onClick={openCreate}>إضافة دين</Button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Icon name="search" size={16} className="absolute inset-y-0 end-3.5 my-auto text-muted pointer-events-none" />
          <input
            className="w-full pe-10 ps-3.5 py-2 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
            placeholder="ابحث عن عميل..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="px-3 py-2 bg-surface border border-rule rounded-md text-sm text-ink-2 focus:outline-none focus:ring-2 focus:ring-accent/40"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">جميع الحالات</option>
          <option value="active">نشط</option>
          <option value="paid">مدفوع</option>
          <option value="overdue">متأخر</option>
          <option value="cancelled">ملغي</option>
        </select>
      </div>

      <DataTable columns={columns} rows={debts} loading={isLoading} error={isError ? toErrorMessage(error, 'فشل تحميل الديون') : null} onRetry={refetch} emptyText="لا توجد ديون" />
      <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'تعديل دين' : 'إضافة دين'}
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>إلغاء</Button>
            <Button loading={createMut.isPending || updateMut.isPending} onClick={handleSubmit}>حفظ</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="اسم العميل" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} required />
          <Input label="رقم الهاتف" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
          <Input label="المبلغ (د.ت)" type="number" step="0.001" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })} required />
          <Input label="تاريخ الاستحقاق" type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
          <Input label="ملاحظات" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </form>
      </Modal>

      <Modal
        open={!!payModal}
        onClose={() => setPayModal(null)}
        title="تسجيل سداد"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPayModal(null)}>إلغاء</Button>
            <Button variant="success" loading={payMut.isPending} onClick={handlePay}>تسجيل السداد</Button>
          </>
        }
      >
        {payModal && (
          <form onSubmit={handlePay} className="space-y-4">
            <p className="text-sm text-ink-2">
              العميل: <span className="font-semibold text-ink">{payModal.customer_name}</span>
            </p>
            <p className="text-sm text-ink-2">
              المتبقي: <span className="font-semibold text-danger">{formatMoney(Number(payModal.total_amount || 0) - Number(payModal.amount_paid || 0))} د.ت</span>
            </p>
            <Input label="مبلغ السداد (د.ت)" type="number" step="0.001" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} autoFocus required />
          </form>
        )}
      </Modal>
    </>
  )
}
