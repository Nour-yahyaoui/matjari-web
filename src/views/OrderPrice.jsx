"use client";
// src/pages/OrderPrice.jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from '@/lib/router'
import PageHeader from '../components/UI/PageHeader'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import { Input } from '../components/UI/Field'
import Icon from '../components/UI/Icon'
import Bidi from '../components/UI/Bidi'
import toast from '../lib/toast'
import { formatMoney } from '../lib/format'
import { toErrorMessage } from '../lib/payload'

const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://matjari-backend.vercel.app'
const getToken = () => localStorage.getItem('pos_token')

const apiCall = async (endpoint, options = {}) => {
  const token = getToken()
  if (!token) throw new Error('No authentication token found')
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(text || `HTTP ${response.status}`)
  }
  return response.json()
}

const STATUS_LABELS = {
  pending: 'قيد الانتظار',
  confirmed: 'مؤكد',
  preparing: 'قيد التحضير',
  ready: 'جاهز',
  delivered: 'تم التسليم',
  cancelled: 'ملغي',
}

export default function OrderPrice() {
  const navigate = useNavigate()
  const { id } = useParams()
  const orderId = id

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [deliveryFee, setDeliveryFee] = useState('0')
  const [totalAmount, setTotalAmount] = useState(0)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!orderId) {
      toast.error('معرف الطلب غير موجود')
      navigate('/orders')
      return
    }
    fetchOrder()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const data = await apiCall(`/api/orders/${orderId}/price`)
      if (data.success) {
        setOrder(data.order)
        const orderItems = data.order.items || []
        setItems(orderItems)
        setDeliveryFee(data.order.delivery_fee?.toString() || '0')
        calculateTotal(orderItems, data.order.delivery_fee || 0)
      } else {
        if (data.error) toast.error(data.error)
        if (data.status === 404) {
          toast.error('الطلب غير موجود')
          navigate('/orders')
        }
      }
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشل في تحميل الطلب'))
    } finally {
      setLoading(false)
    }
  }

  const calculateTotal = (itemsList, fee) => {
    let total = 0
    for (const item of itemsList) {
      const price = parseFloat(item.unit_price) || 0
      total += price * item.quantity
    }
    total += parseFloat(fee) || 0
    setTotalAmount(total)
  }

  const updateItemPrice = (itemId, price) => {
    const updated = items.map((item) =>
      item.id === itemId ? { ...item, unit_price: parseFloat(price) || 0 } : item
    )
    setItems(updated)
    calculateTotal(updated, deliveryFee)
    if (errors[itemId]) {
      const newErrors = { ...errors }
      delete newErrors[itemId]
      setErrors(newErrors)
    }
  }

  const updateDeliveryFee = (fee) => {
    const numFee = parseFloat(fee) || 0
    setDeliveryFee(fee)
    calculateTotal(items, numFee)
  }

  const validateForm = () => {
    const newErrors = {}
    let isValid = true
    for (const item of items) {
      if (!item.unit_price || item.unit_price <= 0) {
        newErrors[item.id] = 'السعر مطلوب'
        isValid = false
      }
    }
    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error('يرجى إدخال الأسعار لجميع المنتجات')
      return
    }
    if (!confirm(`هل أنت متأكد من تأكيد الطلب بمبلغ ${totalAmount.toFixed(3)} د.ت؟`)) return

    setSubmitting(true)
    try {
      // Optional field delivery_fee is always sent with a default.
      const payload = {
        items: items.map((item) => ({ id: item.id, unit_price: parseFloat(item.unit_price) || 0 })),
        delivery_fee: parseFloat(deliveryFee) || 0,
      }
      const data = await apiCall(`/api/orders/${orderId}/price`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
      if (data.success) {
        toast.success(`تم تأكيد الطلب بمبلغ ${totalAmount.toFixed(3)} د.ت`)
        navigate('/orders')
      } else {
        toast.error(data.error || 'فشل في تأكيد الأسعار')
      }
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشل الاتصال بالخادم'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleBack = () => navigate('/orders')

  if (loading) {
    return (
      <>
        <PageHeader title="تحديد الأسعار" icon="tag" />
        <Card className="p-8 text-center">
          <Icon name="spinner" size={26} className="mx-auto block mb-3 animate-spin text-accent" />
          <p className="text-sm text-ink-2">جارِ تحميل الطلب...</p>
        </Card>
      </>
    )
  }

  if (!order) {
    return (
      <>
        <PageHeader title="تحديد الأسعار" icon="tag" />
        <Card className="p-8 text-center">
          <Icon name="clipboard" size={36} className="mx-auto block mb-3 text-muted" />
          <p className="text-lg font-semibold text-ink">الطلب غير موجود</p>
          <Button className="mt-4" onClick={handleBack}>رجوع</Button>
        </Card>
      </>
    )
  }

  const orderNum = order.id ? order.id.slice(-6).toUpperCase() : ''

  return (
    <>
      <PageHeader
        title="تحديد الأسعار"
        subtitle={`الطلب #${orderNum}`}
        icon="tag"
        action={
          <Button variant="ghost" icon="arrowLeft" onClick={handleBack}>رجوع</Button>
        }
      />

      <Card className="p-5">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">{order.customer_name || 'عميل'}</h3>
            <p className="text-sm text-muted">
              <Icon name="phone" size={14} className="inline me-1" />
              {order.customer_phone ? <Bidi text={order.customer_phone} className="tabular" /> : '---'}
            </p>
          </div>
          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
            order.status === 'delivered' ? 'bg-success-soft text-success' :
            order.status === 'cancelled' ? 'bg-danger-soft text-danger' :
            'bg-warning-soft text-warning'
          }`}>
            {STATUS_LABELS[order.status] || order.status}
          </span>
        </div>
      </Card>

      <Card className="p-5 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-ink">المنتجات ({items.length})</h3>
        </div>

        <div className="space-y-3">
          {items.length === 0 && (
            <p className="text-sm text-muted text-center py-6">لا توجد منتجات في هذا الطلب</p>
          )}
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink-2 truncate">{item.product_name}</p>
                <p className="text-xs text-muted">الكمية: {item.quantity}</p>
              </div>
              <Input
                type="number"
                step="0.001"
                value={item.unit_price || ''}
                onChange={(e) => updateItemPrice(item.id, e.target.value)}
                error={errors[item.id]}
                aria-label={`سعر ${item.product_name}`}
                className="w-32"
              />
              <span className="w-24 text-end text-sm font-semibold text-ink tabular hidden sm:block">
                {formatMoney((parseFloat(item.unit_price) || 0) * (item.quantity || 0))} د.ت
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-rule mt-4 pt-4 space-y-3">
          <Input
            label="رسوم التوصيل (د.ت)"
            type="number"
            step="0.001"
            value={deliveryFee}
            onChange={(e) => updateDeliveryFee(e.target.value)}
            className="max-w-xs"
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-2">الإجمالي</span>
            <span className="text-lg font-semibold text-accent tabular">{formatMoney(totalAmount)} د.ت</span>
          </div>
          <Button variant="success" icon="check" onClick={handleSubmit} loading={submitting} className="w-full sm:w-auto">
            {submitting ? 'جاري...' : 'تأكيد الطلب'}
          </Button>
        </div>
      </Card>
    </>
  )
}
