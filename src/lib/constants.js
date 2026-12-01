// src/lib/constants.js

export const PLAN_NAMES = {
  trial: "تجريبي",
  basic: "أساسي",
  medium: "متوسط",
  premium: "مميز",
  pro: "احترافي",
  enterprise: "مؤسسي",
};

export const planLabel = (type) => PLAN_NAMES[type] || type || "أساسي";

export const ROLE_LABELS = {
  manager: "مدير",
  employee: "موظف",
  client: "عميل",
};

export const ORDER_STATUS = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  preparing: "قيد التحضير",
  ready: "جاهز للتسليم",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export const ORDER_STATUS_STYLE = {
  pending: "bg-warning-soft text-warning",
  confirmed: "bg-info-soft text-info",
  preparing: "bg-accent-soft text-accent",
  ready: "bg-success-soft text-success",
  delivered: "bg-success-soft text-success",
  cancelled: "bg-sunken text-muted",
};

export const DEBT_STATUS = {
  active: "نشط",
  paid: "مدفوع",
  overdue: "متأخر",
  cancelled: "ملغي",
};

export const DEBT_STATUS_STYLE = {
  active: "bg-warning-soft text-warning",
  paid: "bg-success-soft text-success",
  overdue: "bg-danger-soft text-danger",
  cancelled: "bg-sunken text-muted",
};

export const DAMAGE_REASONS = [
  { key: "damaged", label: "تالف" },
  { key: "stolen", label: "مسروق" },
  { key: "lost", label: "مفقود" },
  { key: "expired", label: "منتهي الصلاحية" },
  { key: "other", label: "أخرى" },
];

export const DAMAGE_REASON_STYLE = {
  damaged: "bg-warning-soft text-warning",
  stolen: "bg-danger-soft text-danger",
  lost: "bg-sunken text-muted",
  expired: "bg-accent-soft text-accent",
  other: "bg-info-soft text-info",
};

export const MOVEMENT_TYPES = {
  restock: "إضافة مخزون",
  sale: "بيع",
  loss: "تلف",
  return: "إرجاع",
  adjustment: "تعديل",
};
