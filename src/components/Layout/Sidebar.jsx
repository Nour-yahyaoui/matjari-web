// src/components/Layout/Sidebar.jsx
import { NavLink } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { usePermissions } from "../../hooks/usePermissions";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import { getDashboardStats } from "../../api/endpoints";
import Icon from "../UI/Icon";
import Bidi from "../UI/Bidi";
import { planLabel, ROLE_LABELS } from "../../lib/constants";
import { initials, formatDate } from "../../lib/format";

const calculateDaysLeft = (expiresAt) => {
  if (!expiresAt) return 0;
  try {
    const expiry = new Date(expiresAt);
    const diff = expiry.getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  } catch {
    return 0;
  }
};

export default function Sidebar({ open, onClose }) {
  const { user, permissions, logout } = useAuth();
  const { isManager, isEmployee, isClient } = usePermissions();
  const { theme, toggleTheme } = useTheme();

  const { data: dashboardData } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  const planType =
    dashboardData?.planType || permissions?.planName || user?.planType || "basic";
  const expiresAt =
    dashboardData?.expiresAt || user?.expiresAt || user?.expires_at || permissions?.planExpiry;

  const isEmployeeRole = isEmployee || user?.type === "employee";
  const isManagerRole = isManager || user?.type === "manager";
  const isBasicPlan = planType === "basic" || planType === "trial";
  const isMediumPlan = planType === "medium";
  const isAdvancedPlan = planType === "premium" || planType === "pro" || planType === "enterprise";

  const NAV_ITEMS = [
    { to: "/dashboard", icon: "dashboard", label: "لوحة التحكم" },
    { to: "/products", icon: "laptop", label: "المنتجات" },
    { to: "/stock", icon: "boxes", label: "المخزون" },
    { to: "/sales", icon: "cart", label: "المبيعات" },
    { to: "/orders", icon: "clipboard", label: "الطلبات" },
  ];

  if (isManagerRole && !isBasicPlan) {
    NAV_ITEMS.push({ to: "/debts", icon: "wallet", label: "الديون" });
  }
  if (isManagerRole && (isMediumPlan || isAdvancedPlan)) {
    NAV_ITEMS.push({ to: "/employees", icon: "users", label: "الموظفون" });
  }
  if (isManagerRole && isAdvancedPlan) {
    NAV_ITEMS.push({ to: "/financials", icon: "fileText", label: "التقارير المالية" });
    NAV_ITEMS.push({ to: "/stores", icon: "store", label: "المتاجر" });
  }

  const name = user?.fullName || user?.name || "مستخدم";
  const storeName = user?.storeName || user?.store_name || "المتجر";
  const daysLeft = calculateDaysLeft(expiresAt);

  const getRoleLabel = () => {
    if (isEmployeeRole) return ROLE_LABELS.employee;
    if (isManagerRole) return ROLE_LABELS.manager;
    if (isClient) return ROLE_LABELS.client;
    return "مستخدم";
  };

  return (
    <aside
      className={`fixed lg:relative inset-y-0 end-0 z-40 w-[270px] bg-rail text-white flex flex-col flex-shrink-0 h-full overflow-hidden ${
        open ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      }`}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10 flex-shrink-0">
        <div className="w-9 h-9 rounded-md bg-accent text-accent-fg flex items-center justify-center shadow-sm">
          <Icon name="store" size={18} />
        </div>
        <div className="min-w-0">
          <h1 className="text-sm font-semibold tracking-tight truncate">
            <Bidi text={storeName} />
          </h1>
          <p className="text-[10px] text-rail-muted">{getRoleLabel()}</p>
        </div>
      </div>

      {/* Plan strip */}
      <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex-shrink-0">
        <div className="flex justify-between items-center text-[11px]">
          <span className="text-rail-muted">الخطة</span>
          <span className="font-semibold text-accent">{planLabel(planType)}</span>
        </div>
        <div className="flex justify-between items-center text-[11px] mt-1">
          <span className="text-rail-muted">متبقي</span>
          <span
            className={`font-semibold ${daysLeft <= 7 ? "text-rose-400" : "text-white/80"}`}
          >
            {daysLeft} يوم
          </span>
        </div>
        {expiresAt && (
          <div className="flex justify-between items-center text-[10px] mt-1 text-rail-muted">
            <span>تنتهي</span>
            <span className="tabular">{formatDate(expiresAt)}</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-3">
        <p className="px-2 mb-2 text-[10px] font-semibold text-rail-muted uppercase tracking-[0.14em]">
          القائمة الرئيسية
        </p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => window.innerWidth < 1024 && onClose?.()}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-md mb-0.5 transition-colors text-sm font-medium ${
                isActive
                  ? "bg-white/10 text-white"
                  : "text-rail-muted hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <Icon name={item.icon} size={18} className="w-5 justify-center" />
            <span className="flex-1">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white text-sm font-bold">
            {initials(name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">
              <Bidi text={name} />
            </p>
            <p className="text-[10px] text-rail-muted truncate">
              {getRoleLabel()} · {planLabel(planType)}
            </p>
          </div>
          <button
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
            className="text-rail-muted hover:text-white transition-colors p-1.5 rounded-md hover:bg-white/5"
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
          </button>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              logout();
            }}
            aria-label="تسجيل الخروج"
            title="تسجيل الخروج"
            className="text-rail-muted hover:text-rose-400 transition-colors p-1.5 rounded-md hover:bg-white/5"
          >
            <Icon name="logout" size={16} />
          </button>
        </div>
      </div>

      <button
        onClick={onClose}
        aria-label="إغلاق القائمة"
        className="lg:hidden absolute top-3 start-3 text-rail-muted hover:text-white p-1.5"
      >
        <Icon name="x" size={20} />
      </button>
    </aside>
  );
}
