"use client";
// src/pages/Employees.jsx
import { useState, useEffect } from 'react'
import PageHeader from '../components/UI/PageHeader'
import Button from '../components/UI/Button'
import DataTable from '../components/UI/DataTable'
import Pagination from '../components/UI/Pagination'
import Modal from '../components/UI/Modal'
import { Input } from '../components/UI/Field'
import Icon from '../components/UI/Icon'
import Bidi from '../components/UI/Bidi'
import toast from '../lib/toast'
import { usePagination } from '../hooks/usePagination'
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  toggleEmployeeStatus,
} from '../api/endpoints'
import { formatMoney } from '../lib/format'
import { withDefaults, toErrorMessage } from '../lib/payload'

const EMPTY_FORM = {
  full_name: '',
  phone: '',
  access_code: '',
  daily_salary: '',
}

export default function Employees() {
  const { page, limit, offset, goToPage } = usePagination(10)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')
  const [employees, setEmployees] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [actionLoading, setActionLoading] = useState({})
  const [codeModal, setCodeModal] = useState(null)
  const [newAccessCode, setNewAccessCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [codeSubmitting, setCodeSubmitting] = useState(false)

  const loadParams = () => {
    const params = { limit, offset }
    if (search) params.search = search
    return params
  }

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await getEmployees(loadParams())
        if (!active) return
        const list = data?.employees || []
        setEmployees(list)
        setTotal(data?.total ?? list.length)
      } catch (err) {
        if (active) setError(toErrorMessage(err, 'فشل تحميل الموظفين'))
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, offset, search])

  const refresh = async () => {
    try {
      const data = await getEmployees(loadParams())
      const list = data?.employees || []
      setEmployees(list)
      setTotal(data?.total ?? list.length)
    } catch { /* keep previous */ }
  }

  const handleCreate = async (data) => {
    await createEmployee(data)
    toast.success('تمت إضافة الموظف')
    closeModal()
    await refresh()
  }

  const handleUpdate = async (id, data) => {
    await updateEmployee(id, data)
    toast.success('تم تحديث الموظف')
    closeModal()
    await refresh()
  }

  const deleteMut = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذا الموظف؟')) return
    setActionLoading((p) => ({ ...p, [id]: true }))
    try {
      await deleteEmployee(id)
      toast.success('تم حذف الموظف')
      await refresh()
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشلت العملية'))
    } finally {
      setActionLoading((p) => ({ ...p, [id]: false }))
    }
  }

  const toggleStatus = async (id, isActive) => {
    setActionLoading((p) => ({ ...p, [id]: true }))
    try {
      await toggleEmployeeStatus(id, { is_active: !isActive })
      toast.success(isActive ? 'تم إيقاف الموظف' : 'تم تفعيل الموظف')
      await refresh()
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشل تغيير الحالة'))
    } finally {
      setActionLoading((p) => ({ ...p, [id]: false }))
    }
  }

  const updateAccessCode = async (id, code) => {
    setCodeSubmitting(true)
    try {
      await updateEmployee(id, { access_code: code })
      toast.success('تم تحديث رمز الدخول')
      setCodeModal(null)
      setNewAccessCode('')
      setCodeError('')
      await refresh()
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشل تحديث الرمز'))
    } finally {
      setCodeSubmitting(false)
    }
  }

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true) }

  const openEdit = (employee) => {
    setEditing(employee)
    setForm({
      full_name: employee.full_name || '',
      phone: employee.phone || '',
      access_code: '',
      daily_salary: employee.daily_salary || '',
    })
    setModalOpen(true)
  }

  const closeModal = () => { setModalOpen(false); setEditing(null); setForm(EMPTY_FORM) }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.full_name.trim()) { toast.error('اسم الموظف مطلوب'); return }

    let phone = form.phone.trim()
    if (!phone.startsWith('+216') && phone.length === 8) phone = `+216${phone}`

    if (!editing && !form.access_code) { toast.error('رمز الدخول مطلوب'); return }

    if (form.access_code && !/^\d{6}$/.test(form.access_code)) {
      toast.error('رمز الدخول يجب أن يتكون من 6 أرقام'); return
    }

    // Optional fields are sent with a default so the backend always receives them.
    const payload = withDefaults(
      {
        full_name: form.full_name.trim(),
        phone,
        daily_salary: Number(form.daily_salary) || 0,
        access_code: form.access_code || undefined,
      },
      { access_code: '', daily_salary: 0 }
    )

    try {
      if (editing) await handleUpdate(editing.id, payload)
      else await handleCreate(payload)
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشلت العملية'))
    }
  }

  const handleCodeSubmit = () => {
    if (!newAccessCode) { setCodeError('يرجى إدخال رمز جديد'); return }
    if (newAccessCode.length !== 6 || !/^\d{6}$/.test(newAccessCode)) {
      setCodeError('رمز الدخول يجب أن يكون 6 أرقام'); return
    }
    updateAccessCode(codeModal.id, newAccessCode)
  }

  const columns = [
    { key: 'full_name', header: 'الاسم', render: (r) => r.full_name || r.name || '—' },
    { key: 'phone', header: 'الهاتف', render: (r) => r.phone ? <Bidi text={r.phone} className="tabular" /> : '—' },
    { key: 'daily_salary', header: 'الراتب اليومي', numeric: true, render: (r) => (r.daily_salary ? `${formatMoney(r.daily_salary)} د.ت` : '—') },
    {
      key: 'is_active',
      header: 'الحالة',
      render: (r) => {
        const isActive = r.is_active !== false
        return (
          <button
            onClick={() => toggleStatus(r.id, isActive)}
            disabled={actionLoading[r.id]}
            className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
              isActive ? 'bg-success-soft text-success hover:bg-success/20' : 'bg-sunken text-muted hover:bg-rule'
            }`}
          >
            {actionLoading[r.id] ? <Icon name="spinner" size={12} className="animate-spin" /> : isActive ? 'نشط' : 'موقوف'}
          </button>
        )
      },
    },
    {
      key: 'actions',
      header: '',
      render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => openCodeModal(r)} aria-label="رمز الدخول" title="رمز الدخول" className="text-ink-2 hover:text-accent rounded-md p-1.5 hover:bg-sunken transition-colors">
            <Icon name="key" size={15} />
          </button>
          <button onClick={() => openEdit(r)} aria-label="تعديل" className="text-ink-2 hover:text-accent rounded-md p-1.5 hover:bg-sunken transition-colors">
            <Icon name="pencil" size={15} />
          </button>
          <button onClick={() => deleteMut(r.id)} aria-label="حذف" className="text-ink-2 hover:text-danger rounded-md p-1.5 hover:bg-sunken transition-colors">
            <Icon name="trash" size={15} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="الموظفون"
        subtitle="إدارة الموظفين والرمز اليومي للدخول"
        icon="users"
        action={<Button icon="plus" onClick={openCreate}>إضافة موظف</Button>}
      />

      <div className="relative max-w-sm mb-4">
        <Icon name="search" size={16} className="absolute inset-y-0 end-3.5 my-auto text-muted pointer-events-none" />
        <input
          className="w-full pe-10 ps-3.5 py-2 bg-surface border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
          placeholder="ابحث عن موظف..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <DataTable columns={columns} rows={employees} loading={loading} error={error} onRetry={refresh} emptyText="لا توجد موظفين" />
      <Pagination page={page} limit={limit} total={total} onPageChange={goToPage} />

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'تعديل موظف' : 'إضافة موظف'}
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>إلغاء</Button>
            <Button onClick={handleSubmit}>حفظ</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="الاسم الكامل" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
          <Input label="رقم الهاتف" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="رمز الدخول (6 أرقام)" value={form.access_code} onChange={(e) => setForm({ ...form, access_code: e.target.value })} />
          <Input label="الراتب اليومي (د.ت)" type="number" step="0.001" value={form.daily_salary} onChange={(e) => setForm({ ...form, daily_salary: e.target.value })} />
        </form>
      </Modal>

      <Modal
        open={!!codeModal}
        onClose={() => setCodeModal(null)}
        title="تغيير رمز الدخول"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCodeModal(null)}>إلغاء</Button>
            <Button loading={codeSubmitting} onClick={handleCodeSubmit}>حفظ</Button>
          </>
        }
      >
        {codeModal && (
          <div className="space-y-4">
            <p className="text-sm text-ink-2">
              الموظف: <span className="font-semibold text-ink">{codeModal.full_name || codeModal.name}</span>
            </p>
            <Input
              label="رمز جديد (6 أرقام)"
              value={newAccessCode}
              onChange={(e) => { setNewAccessCode(e.target.value); setCodeError('') }}
              error={codeError}
              autoFocus
            />
          </div>
        )}
      </Modal>
    </>
  )
}
