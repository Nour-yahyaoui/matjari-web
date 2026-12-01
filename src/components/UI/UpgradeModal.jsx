// src/components/UI/UpgradeModal.jsx
import { useNavigate } from "react-router-dom";
import Modal from "./Modal";
import Button from "./Button";
import Icon from "./Icon";

const FEATURES = {
  employees: { icon: "users", title: "إدارة الموظفين", description: "أضف وادير فريق عملك بكل سهولة" },
  debts: { icon: "wallet", title: "إدارة الديون", description: "تتبع ديون العملاء وسدادها" },
  financials: { icon: "fileText", title: "التقارير المالية", description: "شاهد أرباحك وخسائرك اليومية والشهرية" },
  stores: { icon: "store", title: "المتاجر المتعددة", description: "ادير متاجر متعددة من لوحة تحكم واحدة" },
  clients: { icon: "users", title: "إدارة العملاء", description: "تتبع عملائك وتواصل معهم" },
  reports: { icon: "chartBar", title: "التقارير المتقدمة", description: "تحليلات وتقارير متقدمة لأعمالك" },
};

export default function UpgradeModal({ open, onClose, feature, planType = "أساسي" }) {
  const navigate = useNavigate();
  const featureInfo = FEATURES[feature] || {
    icon: "lock",
    title: "هذه الميزة",
    description: "غير متاحة في خطتك الحالية",
  };

  const handleUpgrade = () => {
    onClose();
    navigate("/settings?tab=plan");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="ميزة غير متاحة"
      footer={
        <div className="flex gap-2 w-full">
          <Button variant="ghost" onClick={onClose} className="flex-1">
            رجوع
          </Button>
          <Button variant="warning" onClick={handleUpgrade} className="flex-1" icon="crown">
            ترقية الخطة
          </Button>
        </div>
      }
    >
      <div className="text-center py-2">
        <div className="w-16 h-16 mx-auto bg-warning-soft text-warning rounded-full flex items-center justify-center mb-4">
          <Icon name={featureInfo.icon} size={28} />
        </div>

        <p className="text-sm text-ink-2 mb-1">
          ميزة <span className="font-semibold text-ink">{featureInfo.title}</span> غير متاحة في
          خطتك الحالية
        </p>

        <div className="mt-4 p-4 bg-sunken rounded-md">
          <p className="text-xs text-ink-2">
            <span className="font-semibold text-ink">خطة {planType}</span> · قم بالترقية إلى
            <span className="font-semibold text-success mr-1"> خطة متوسطة</span> أو
            <span className="font-semibold text-accent ml-1"> خطة مميزة</span>
          </p>
          <p className="text-xs text-muted mt-2">{featureInfo.description}</p>
        </div>

        <div className="mt-4 flex justify-center gap-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <Icon name="check" size={14} className="text-muted" /> أساسي
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="check" size={14} className="text-muted" /> متوسط
          </span>
          <span className="inline-flex items-center gap-1">
            <Icon name="crown" size={14} className="text-warning" /> مميز
          </span>
        </div>
      </div>
    </Modal>
  );
}
