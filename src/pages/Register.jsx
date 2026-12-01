// src/pages/Register.jsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Input } from '../components/UI/Field'
import Button from '../components/UI/Button'
import Icon from '../components/UI/Icon'
import toast from '../lib/toast'
import { registerManager } from '../api/endpoints'
import { toErrorMessage } from '../lib/payload'

const STRENGTH_COLOR = {
  weak: 'bg-danger',
  medium: 'bg-warning',
  strong: 'bg-success',
}
const STRENGTH_TEXT = {
  weak: 'text-danger',
  medium: 'text-warning',
  strong: 'text-success',
}

export default function Register() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, label: '', color: 'bg-rule' })
  const [form, setForm] = useState({
    store_name: '',
    owner_name: '',
    phone: '',
    password: '',
  })

  const update = (key) => (e) => {
    const value = e.target.value
    setForm({ ...form, [key]: value })
    if (key === 'password') checkPasswordStrength(value)
  }

  const checkPasswordStrength = (password) => {
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
    if (/\d/.test(password)) score++
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score++

    let label, color
    if (password.length === 0) {
      label = ''
      color = 'bg-rule'
    } else if (score <= 1) {
      label = 'ضعيفة'
      color = STRENGTH_COLOR.weak
    } else if (score <= 3) {
      label = 'متوسطة'
      color = STRENGTH_COLOR.medium
    } else {
      label = 'قوية'
      color = STRENGTH_COLOR.strong
    }
    setPasswordStrength({ score, label, color })
  }

  const validatePassword = (password) => {
    if (password.length < 8) return { valid: false, message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' }
    if (!/[A-Z]/.test(password)) return { valid: false, message: 'كلمة المرور يجب أن تحتوي على حرف كبير واحد على الأقل' }
    if (!/[0-9]/.test(password)) return { valid: false, message: 'كلمة المرور يجب أن تحتوي على رقم واحد على الأقل' }
    return { valid: true, message: 'كلمة مرور قوية' }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const passwordCheck = validatePassword(form.password)
    if (!passwordCheck.valid) {
      toast.error(passwordCheck.message)
      setLoading(false)
      return
    }

    let rawPhone = form.phone.trim().replace(/\s/g, '')
    if (!rawPhone.startsWith('+216') && rawPhone.length === 8) {
      rawPhone = `+216${rawPhone}`
    }

    try {
      await registerManager({
        store_name: form.store_name,
        owner_name: form.owner_name,
        phone: rawPhone,
        password: form.password,
      })
      toast.success('تم إنشاء المتجر بنجاح! يمكنك تسجيل الدخول الآن.')
      navigate('/login')
    } catch (err) {
      toast.error(toErrorMessage(err, 'فشل إنشاء الحساب'))
    } finally {
      setLoading(false)
    }
  }

  const strengthTextColor = () => {
    if (passwordStrength.label === 'قوية') return STRENGTH_TEXT.strong
    if (passwordStrength.label === 'متوسطة') return STRENGTH_TEXT.medium
    if (passwordStrength.label === 'ضعيفة') return STRENGTH_TEXT.weak
    return 'text-muted'
  }

  const barWidth = Math.min((passwordStrength.score / 5) * 100, 100)

  return (
    <div className="min-h-screen w-full bg-paper py-8 px-4 overflow-y-auto">
      <div className="w-full max-w-2xl mx-auto py-4">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-accent text-accent-fg rounded-2xl flex items-center justify-center mx-auto shadow-sm shadow-accent/20">
            <Icon name="store" size={24} />
          </div>
          <h1 className="text-xl font-bold text-ink mt-3">إنشاء متجر جديد</h1>
          <p className="text-sm text-muted">اشترك الآن واحصل على 14 يوم تجريبي مجاني</p>
        </div>

        <div className="bg-surface rounded-2xl shadow-sm border border-rule p-6 sm:p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="اسم المتجر *" value={form.store_name} onChange={update('store_name')} required placeholder="مثال: متجر العصرية" />
              <Input label="اسم المالك *" value={form.owner_name} onChange={update('owner_name')} required placeholder="الاسم الكامل للمالك" />
              <Input label="رقم الهاتف *" value={form.phone} onChange={update('phone')} required placeholder="XXXXXXXX (8 أرقام)" />

              <div className="relative sm:col-span-1">
                <Input
                  label="كلمة المرور *"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={update('password')}
                  required
                  placeholder="8 أحرف على الأقل"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'إخفاء' : 'إظهار'}
                  className="absolute end-3 bottom-3 text-muted hover:text-ink-2"
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={16} />
                </button>

                {form.password.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-rule rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={`text-[10px] font-medium ${strengthTextColor()}`}>{passwordStrength.label}</span>
                      <span className={`text-[10px] ${strengthTextColor()}`}>
                        {passwordStrength.label === 'قوية' ? 'آمن' : passwordStrength.label === 'متوسطة' ? 'جيد' : 'ضعيف'}
                      </span>
                    </div>
                    {passwordStrength.label !== 'قوية' && (
                      <p className="text-[9px] text-muted">استخدم 8 أحرف + حرف كبير + رقم + رمز</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <Button type="submit" className="w-full mt-6 py-3" loading={loading}>
              إنشاء المتجر
            </Button>
          </form>

          <div className="mt-5 pt-5 border-t border-rule text-center">
            <p className="text-sm text-muted">
              لديك حساب بالفعل؟{' '}
              <Link to="/login" className="text-accent hover:underline font-medium">تسجيل الدخول</Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-muted mt-6 pb-4">
          © 2026 متجري — جميع الحقوق محفوظة
        </p>
      </div>
    </div>
  )
}
