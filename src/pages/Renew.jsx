// src/pages/Renew.jsx
import { useNavigate } from 'react-router-dom'
import Card from '../components/UI/Card'
import Button from '../components/UI/Button'
import Icon from '../components/UI/Icon'

export default function Renew() {
  const navigate = useNavigate()

  const handleWhatsApp = () => {
    const phone = '25739896'
    const message = encodeURIComponent('السلام عليكم، أريد تجديد اشتراك متجري')
    window.open(`https://wa.me/216${phone}?text=${message}`, '_blank')
  }

  const handleCall1 = () => window.location.href = 'tel:+21625739896'
  const handleCall2 = () => window.location.href = 'tel:+21658923247'

  const Action = ({ onClick, icon, iconBg, iconColor, title, subtitle }) => (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 bg-surface border border-rule rounded-xl hover:bg-surface-2 transition-colors text-start"
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${iconBg} ${iconColor}`}>
          <Icon name={icon} size={18} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-xs text-muted">{subtitle}</p>
        </div>
      </div>
      <Icon name="arrowLeft" size={16} className="text-muted" />
    </button>
  )

  return (
    <div className="min-h-screen bg-paper p-4 sm:p-6 flex items-center justify-center">
      <Card className="max-w-lg w-full p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-warning-soft text-warning">
            <Icon name="crown" size={28} />
          </div>
          <h1 className="text-2xl font-bold text-ink">تجديد الاشتراك</h1>
          <p className="text-sm text-muted mt-1">تواصل معنا لتجديد اشتراكك في متجري</p>
        </div>

        <div className="space-y-3">
          <Action
            onClick={handleWhatsApp}
            icon="messageCircle"
            iconBg="bg-success-soft"
            iconColor="text-success"
            title="واتساب"
            subtitle="+216 25 739 896"
          />
          <Action
            onClick={handleCall1}
            icon="phone"
            iconBg="bg-accent-soft"
            iconColor="text-accent"
            title="اتصال"
            subtitle="+216 25 739 896"
          />
          <Action
            onClick={handleCall2}
            icon="phone"
            iconBg="bg-accent-soft"
            iconColor="text-accent"
            title="اتصال (احتياطي)"
            subtitle="+216 58 923 247"
          />
        </div>

        <div className="mt-6 pt-6 border-t border-rule">
          <p className="text-xs text-center text-muted inline-flex items-center gap-1">
            <Icon name="shield" size={12} />
            سيتم تفعيل اشتراكك فور تأكيد الدفع
          </p>
        </div>

        <Button variant="outline" className="w-full mt-4" onClick={() => navigate('/dashboard')}>
          العودة إلى لوحة التحكم
        </Button>
      </Card>
    </div>
  )
}
