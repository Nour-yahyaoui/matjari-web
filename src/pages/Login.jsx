// src/pages/Login.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '../components/UI/Field'
import Button from '../components/UI/Button'
import Icon from '../components/UI/Icon'
import toast from '../lib/toast'
import { useAuth } from '../contexts/AuthContext'
import { toErrorMessage } from '../lib/payload'

const ROLES = [
  { value: 'manager', label: 'مدير', icon: 'userTie' },
  { value: 'employee', label: 'موظف', icon: 'user' },
]

export default function Login() {
  const { login } = useAuth()
  const [role, setRole] = useState('manager')
  const [form, setForm] = useState({ phone: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    let rawPhone = form.phone.trim().replace(/\s/g, '')
    if (!rawPhone.startsWith('+216') && rawPhone.length === 8) {
      rawPhone = `+216${rawPhone}`
    }

    const payload = { login_type: role, phone: rawPhone }
    if (role === 'employee') {
      payload.access_code = form.password
    } else {
      payload.password = form.password
    }

    try {
      await login(payload)
    } catch (err) {
      const message = toErrorMessage(err, 'فشل تسجيل الدخول')
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-paper px-4 py-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-4 sm:mb-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-accent text-accent-fg rounded-2xl flex items-center justify-center mx-auto shadow-sm shadow-accent/20">
            <Icon name="store" size={22} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-ink mt-3">متجري</h1>
          <p className="text-xs sm:text-sm text-muted">نظام إدارة المتاجر الذكي</p>
        </div>

        <Link
          to="/register/manager"
          className="block w-full text-center py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-accent border-2 border-accent/30 rounded-xl hover:bg-accent/5 transition-colors mb-3 sm:mb-4"
        >
          <Icon name="store" size={13} className="inline me-1.5" />
          إنشاء متجر جديد
        </Link>

        <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4 sm:mb-6">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              className={`p-3 sm:p-4 rounded-xl border-2 transition-colors ${
                role === r.value
                  ? 'border-accent bg-accent-soft'
                  : 'border-rule hover:border-ink-2'
              }`}
            >
              <Icon name={r.icon} size={20} className={role === r.value ? 'text-accent' : 'text-muted'} />
              <p className={`text-xs sm:text-sm font-medium mt-1 ${role === r.value ? 'text-accent' : 'text-muted'}`}>
                {r.label}
              </p>
            </button>
          ))}
        </div>

        <div className="bg-surface rounded-2xl shadow-sm border border-rule p-4 sm:p-6">
          <form onSubmit={handleSubmit}>
            <Input
              label="رقم الهاتف"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="XXXXXXXX أو +216XXXXXXXX"
              required
            />

            <div className="relative">
              <Input
                label={role === 'employee' ? 'رمز الدخول (6 أرقام)' : 'كلمة المرور'}
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={role === 'employee' ? '••••••' : '••••••••'}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'إخفاء' : 'إظهار'}
                className="absolute end-3 bottom-3 text-muted hover:text-ink-2"
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
              </button>
            </div>

            {error && (
              <div className="mt-2 p-2 sm:p-3 bg-danger-soft border border-danger/40 rounded-lg">
                <p className="text-danger text-xs sm:text-sm text-center inline-flex items-center gap-1">
                  <Icon name="alert" size={13} /> {error}
                </p>
              </div>
            )}

            <Button type="submit" className="w-full mt-4 py-2.5" loading={loading}>
              تسجيل الدخول
            </Button>
          </form>
        </div>

        <p className="text-center text-[10px] sm:text-xs text-muted mt-4 sm:mt-6">
          © 2026 متجري — جميع الحقوق محفوظة
        </p>
      </div>
    </div>
  )
}
