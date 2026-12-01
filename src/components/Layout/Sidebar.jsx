"use client";

// src/components/Layout/Sidebar.jsx
// ---------------------------------------------------------------------------
// Collapsible + resizable navigation rail.
//
// - Collapse: toggle to an icon-only rail (persisted in localStorage).
// - Resize: a drag handle on the rail's inner edge lets the user widen/narrow
//   the rail (persisted, clamped between min/max).
// - The rail always sits on the right; the app never flips to LTR.
// - Nav labels are localised (French / Arabic) via the i18n context.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { NavLink } from "@/lib/router";
import { usePermissions } from "@/hooks/usePermissions";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useI18n } from "@/i18n/I18nContext";
import { getDashboardStats } from "@/api/endpoints";
import Icon from "../UI/Icon";
import Bidi from "../UI/Bidi";
import { planLabel, ROLE_LABELS } from "@/lib/constants";
import { initials, formatDate } from "@/lib/format";

const MIN_W = 76; // icon-only rail
const MAX_W = 320;
const STORE_KEY = "matjari.sidebarWidth";
const COLLAPSE_KEY = "matjari.sidebarCollapsed";
const DEFAULT_W = 264;

function calculateDaysLeft(expiresAt) {
  if (!expiresAt) return 0;
  try {
    const diff = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  } catch {
    return 0;
  }
}

function readWidth() {
  if (typeof window === "undefined") return DEFAULT_W;
  const raw = parseFloat(window.localStorage.getItem(STORE_KEY));
  return Number.isFinite(raw) ? Math.min(MAX_W, Math.max(MIN_W, raw)) : DEFAULT_W;
}

function readCollapsed() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(COLLAPSE_KEY) === "1";
}

export default function Sidebar({ mobileOpen, onCloseMobile }) {
  const { user, permissions, logout } = useAuth();
  const { isManager, isEmployee, isClient } = usePermissions();
  const { theme, toggleTheme } = useTheme();
  const { t, isAr } = useI18n();
  const pathname = usePathname();

  const [width, setWidth] = useState(readWidth);
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const dragging = useRef(false);

  const { data: dashboardData } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
    // Stats are cached on the backend for 30s — match that so we don't
    // hammer the API. No polling, no per-second refetch.
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    gcTime: 5 * 60_000,
  });

  // Persist width + collapse state.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORE_KEY, String(width));
    } catch {}
  }, [width]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {}
  }, [collapsed]);

  const toggleCollapse = useCallback(() => setCollapsed((c) => !c), []);

  // Drag-to-resize.
  const onPointerDown = useCallback((e) => {
    dragging.current = true;
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;

    const move = (ev) => {
      if (!dragging.current) return;
      // RTL: the rail is on the right, so dragging left widens it.
      const delta = startX - ev.clientX;
      const next = Math.min(MAX_W, Math.max(MIN_W, startW + delta));
      setWidth(next);
      if (next > MIN_W + 8) setCollapsed(false);
    };
    const up = () => {
      dragging.current = false;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }, [width]);

  const planType =
    dashboardData?.planType || permissions?.planName || user?.planType || "basic";
  const expiresAt =
    dashboardData?.expiresAt ||
    user?.expiresAt ||
    user?.expires_at ||
    permissions?.planExpiry;

  const isEmployeeRole = isEmployee || user?.type === "employee";
  const isManagerRole = isManager || user?.type === "manager";
  const isBasicPlan = planType === "basic" || planType === "trial";
  const isMediumPlan = planType === "medium";
  const isAdvancedPlan =
    planType === "premium" || planType === "pro" || planType === "enterprise";

  const NAV_ITEMS = [
    { to: "/dashboard", icon: "dashboard", label: t("nav.dashboard") },
    { to: "/products", icon: "laptop", label: t("nav.products") },
    { to: "/stock", icon: "boxes", label: t("nav.stock") },
    { to: "/sales", icon: "cart", label: t("nav.sales") },
    { to: "/orders", icon: "clipboard", label: t("nav.orders") },
  ];

  if (isManagerRole && !isBasicPlan) {
    NAV_ITEMS.push({ to: "/debts", icon: "wallet", label: t("nav.debts") });
  }
  if (isManagerRole && (isMediumPlan || isAdvancedPlan)) {
    NAV_ITEMS.push({ to: "/employees", icon: "users", label: t("nav.employees") });
  }
  if (isManagerRole && isAdvancedPlan) {
    NAV_ITEMS.push({
      to: "/financials",
      icon: "fileText",
      label: t("nav.financials"),
    });
    NAV_ITEMS.push({ to: "/stores", icon: "store", label: t("nav.stores") });
  }

  const name = user?.fullName || user?.name || t("nav.dashboard");
  const storeName = user?.storeName || user?.store_name || t("app.name");
  const daysLeft = calculateDaysLeft(expiresAt);

  const getRoleLabel = () => {
    if (isEmployeeRole) return ROLE_LABELS.employee;
    if (isManagerRole) return ROLE_LABELS.manager;
    if (isClient) return ROLE_LABELS.client;
    return "—";
  };

  const effectiveWidth = collapsed ? MIN_W : width;
  const showLabels = !collapsed;

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden animate-fade-in"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:relative inset-y-0 end-0 z-50 bg-rail text-rail-fg flex flex-col flex-shrink-0 h-full overflow-hidden shadow-lg lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
        }`}
        style={{ width: effectiveWidth }}
      >
        {/* Brand + collapse toggle */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-white/10 flex-shrink-0">
          <div className="w-9 h-9 rounded-md bg-accent text-accent-fg flex items-center justify-center shadow-sm flex-shrink-0">
            <Icon name="store" size={18} />
          </div>
          {showLabels && (
            <div className="min-w-0 flex-1">
              <h1 className="text-sm font-semibold tracking-tight truncate">
                <Bidi text={storeName} />
              </h1>
              <p className="text-[10px] text-rail-muted">{getRoleLabel()}</p>
            </div>
          )}
          <button
            onClick={toggleCollapse}
            aria-label={collapsed ? t("common.open") : t("common.close")}
            title={collapsed ? t("common.open") : t("common.close")}
            className="text-rail-muted hover:text-white transition-colors p-1.5 rounded-md hover:bg-white/5 flex-shrink-0"
          >
            <Icon
              name={collapsed ? "chevronRight" : "chevronLeft"}
              size={16}
              className={isAr ? "" : ""}
            />
          </button>
        </div>

        {/* Plan strip */}
        {showLabels && (
          <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex-shrink-0">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-rail-muted">{t("dashboard.plan")}</span>
              <span className="font-semibold text-accent">
                {planLabel(planType)}
              </span>
            </div>
            <div className="flex justify-between items-center text-[11px] mt-1">
              <span className="text-rail-muted">{t("dashboard.expiresAt")}</span>
              <span
                className={`font-semibold ${
                  daysLeft <= 7 ? "text-danger" : "text-white/80"
                }`}
              >
                {daysLeft} {isAr ? "يوم" : "jour"}
              </span>
            </div>
            {expiresAt && (
              <div className="flex justify-between items-center text-[10px] mt-1 text-rail-muted">
                <span>{t("dashboard.expiresAt")}</span>
                <span className="tabular-nums">{formatDate(expiresAt)}</span>
              </div>
            )}
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-2">
          {showLabels && (
            <p className="px-2 mb-2 text-[10px] font-semibold text-rail-muted uppercase tracking-[0.14em]">
              {t("nav.section.main")}
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.to || pathname.startsWith(item.to + "/");
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => window.innerWidth < 1024 && onCloseMobile?.()}
                className={
                  active
                    ? "flex items-center gap-3 px-3 py-2.5 rounded-md mb-0.5 transition-colors text-sm font-medium bg-white/10 text-white"
                    : "flex items-center gap-3 px-3 py-2.5 rounded-md mb-0.5 transition-colors text-sm font-medium text-rail-muted hover:bg-white/5 hover:text-white"
                }
              >
                <Icon name={item.icon} size={18} className="w-5 justify-center flex-shrink-0" />
                {showLabels && <span className="flex-1 truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-white/10 p-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {initials(name)}
            </div>
            {showLabels && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  <Bidi text={name} />
                </p>
                <p className="text-[10px] text-rail-muted truncate">
                  {getRoleLabel()} · {planLabel(planType)}
                </p>
              </div>
            )}
            <button
              onClick={toggleTheme}
              aria-label={t("theme.toggle")}
              title={t("theme.toggle")}
              className="text-rail-muted hover:text-white transition-colors p-1.5 rounded-md hover:bg-white/5 flex-shrink-0"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                logout();
              }}
              aria-label={t("logout.action")}
              title={t("logout.action")}
              className="text-rail-muted hover:text-danger transition-colors p-1.5 rounded-md hover:bg-white/5 flex-shrink-0"
            >
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>

        {/* Resize handle — only meaningful when expanded */}
        {!collapsed && (
          <div
            onPointerDown={onPointerDown}
            className="resize-handle hidden lg:flex items-center justify-center w-1.5 end-0 top-0 h-full"
            aria-label="resize"
            role="separator"
            aria-orientation="vertical"
          >
            <span className="resize-grip" />
          </div>
        )}

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          aria-label={t("common.close")}
          className="lg:hidden absolute top-3 start-3 text-rail-muted hover:text-white p-1.5"
        >
          <Icon name="x" size={20} />
        </button>
      </aside>
    </>
  );
}
