"use client";
import { useAppQuery } from "@/lib/useAppQuery";
import { useAppMutation } from "@/lib/useAppMutation";
// src/pages/Stores.jsx
import { useState } from 'react'
import { queryClient } from "@/lib/queryClient";
import PageHeader from '../components/UI/PageHeader'
import Card, { EmptyState } from '../components/UI/Card'
import Button from '../components/UI/Button'
import Modal from '../components/UI/Modal'
import { Input } from '../components/UI/Field'
import Icon from '../components/UI/Icon'
import toast from '../lib/toast'
import { getStores, createStore, switchStore } from '../api/endpoints'
import { usePermissions } from '../hooks/usePermissions'
import { useAuth } from '../contexts/AuthContext'
import { withDefaults, toErrorMessage } from '../lib/payload'

export default function Stores() {
  const { canManageStores } = usePermissions()
  const { updateUserToken } = useAuth()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ name: '', address: '' })
  
  const { data, isLoading } = useAppQuery({
    queryKey: ['stores'],
    queryFn: getStores,
    enabled: canManageStores,
  })

  const createMut = useAppMutation({
    mutationFn: createStore,
    onSuccess: () => {
      toast.success('تم إنشاء المتجر')
      queryClient.invalidateQueries({ queryKey: ['stores'] })
      setModalOpen(false)
      setForm({ name: '', address: '' })
    },
    onError: (e) => toast.error(toErrorMessage(e, 'فشلت العملية')),
  })

  const switchMut = useAppMutation({
    mutationFn: switchStore,
    onSuccess: (data) => {
      toast.success('تم التبديل إلى المتجر المحدد')
      if (data?.token) updateUserToken(data.token, data.user)
    },
    onError: (e) => toast.error(toErrorMessage(e, 'فشلت العملية')),
  })

  if (!canManageStores) {
    return <Card className="p-8 text-center text-sm text-ink-2">هذه الميزة متاحة فقط لخطة Premium</Card>
  }

  const stores = data?.items || data?.stores || []

  return (
    <>
      <PageHeader
        title="المتاجر"
        subtitle="إدارة المتاجر المتعددة والتبديل بينها"
        icon="store"
        action={<Button icon="plus" onClick={() => setModalOpen(true)}>إنشاء متجر</Button>}
      />

      {isLoading && <p className="text-xs text-muted">جارِ التحميل...</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stores.map((store) => (
          <Card key={store.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent flex items-center justify-center">
                <Icon name="store" size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink truncate">{store.name}</p>
                <p className="text-xs text-muted truncate">{store.address || '—'}</p>
              </div>
            </div>
            <div className="mt-auto">
              <Button variant="outline" icon="swap" onClick={() => switchMut.mutate(store.id)} loading={switchMut.isPending}>
                التبديل لهذا المتجر
              </Button>
            </div>
          </Card>
        ))}
        {!isLoading && stores.length === 0 && (
          <Card className="col-span-full">
            <EmptyState icon="store" title="لا توجد متاجر بعد" description="أنشئ متجرك الأول لتبدأ" />
          </Card>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إنشاء متجر جديد"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)}>إلغاء</Button>
            <Button
              loading={createMut.isPending}
              onClick={() => {
                if (!form.name.trim()) { toast.error('اسم المتجر مطلوب'); return }
                createMut.mutate(withDefaults({ name: form.name, address: form.address }, { address: '' }))
              }}
            >
              حفظ
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="اسم المتجر" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="العنوان" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
      </Modal>
    </>
  )
}
