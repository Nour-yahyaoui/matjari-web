"use client";

// Mobile-first header: compact by default, search appears at md+, logo text
// appears at sm+, user name appears at sm+.

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@/lib/router";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n/I18nContext";
import Icon from "../UI/Icon";
import Bidi from "../UI/Bidi";
import { planLabel } from "@/lib/constants";
import { initials, formatDate } from "@/lib/format";

export default function Header({ onHamburgerClick }) {
  const { theme, toggleTheme } = useTheme();
  const { user, permissions, logout } = useAuth();
  const { t, isAr, otherLang, toggle: toggleLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  const name = user?.fullName || user?.name || "—";

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(/^\d+$/.test(q) ? `/sales?scan=${encodeURIComponent(q)}` : `/products?search=${encodeURIComponent(q)}`);
    setQuery("");
  };

  return (
    <header className="flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 md:px-6 h-14 sm:h-16 bg-surface border-b border-rule shadow-sm z-20 flex-shrink-0">
      {/* Logo + hamburger */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          onClick={onHamburgerClick}
          aria-label={t("nav.section.main")}
          className="lg:hidden text-ink-2 hover:text-ink rounded-md p-2 hover:bg-sunken transition-colors flex-shrink-0"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-md bg-rail text-white flex items-center justify-center shadow-sm flex-shrink-0">
          <Icon name="store" size={16} className="sm:hidden" />
          <Icon name="store" size={18} className="hidden sm:block" />
        </div>
        <span className="text-sm sm:text-base font-semibold text-ink hidden sm:block truncate max-w-[160px]">
          <Bidi text={user?.storeName || t("app.name")} />
        </span>
      </div>

      {/* Search — md+ only, takes available space */}
      <form onSubmit={handleSearch} className="relative hidden md:flex flex-1 max-w-md mx-auto">
        <Icon
          name="search"
          size={16}
          className="absolute inset-y-0 start-3.5 my-auto text-muted pointer-events-none"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("common.search")}
          aria-label={t("common.search")}
          className="w-full px-10 py-2 bg-surface-2 border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
        />
      </form>

      {/* Right cluster */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Language switch */}
        <button
          onClick={toggleLang}
          aria-label={isAr ? otherLang.label : otherLang.label}
          title={t("lang.switchTo")}
          className="text-xs font-semibold text-ink-2 hover:text-accent hover:bg-accent-soft rounded-md px-2 py-1.5 transition-colors"
        >
          {isAr ? "FR" : "ع"}
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          aria-label={t("theme.toggle")}
          title={t("theme.toggle")}
          className="text-ink-2 hover:text-ink rounded-md p-2 hover:bg-sunken transition-colors flex-shrink-0"
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2 rounded-md hover:bg-sunken transition-colors px-2 py-1.5"
          >
            <span className="text-xs font-medium text-ink-2 hidden sm:block truncate max-w-[90px]">
              <Bidi text={name} />
            </span>
            <div className="w-8 h-8 rounded-full bg-rail text-white flex items-center justify-center text-xs font-bold border border-rule flex-shrink-0">
              {initials(name)}
            </div>
            <Icon name="chevronRight" size={14} className="text-muted hidden sm:block" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute end-0 top-full mt-2 w-64 bg-surface border border-rule rounded-lg shadow-md p-4 animate-scale-in z-40"
            >
              <div className="text-xs space-y-1.5 mb-3 pb-3 border-b border-rule">
                <div className="flex justify-between gap-2 text-muted">
                  <span>{t("dashboard.plan")}</span>
                  <span className="font-semibold text-accent">
                    <Bidi text={permissions?.planName || planLabel(user?.planType) || "—"} />
                  </span>
                </div>
                {permissions?.planExpiry && (
                  <div className="flex justify-between gap-2 text-muted">
                    <span>{t("dashboard.expiresAt")}</span>
                    <span className="font-semibold text-ink tabular-nums">{formatDate(permissions.planExpiry)}</span>
                  </div>
                )}
                {permissions?.daysLeft != null && (
                  <div
                    className={`text-center mt-1 text-[11px] ${
                      permissions.daysLeft <= 7 ? "text-danger" : "text-success"
                    }`}
                  >
                    {permissions.daysLeft} {isAr ? "يوم" : "jour"}
                  </div>
                )}
              </div>

              <button
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
                role="menuitem"
                className="w-full flex items-center justify-center gap-2 text-danger hover:bg-danger-soft py-2 rounded-md transition-colors text-sm font-medium"
              >
                <Icon name="logout" size={16} /> {t("logout.action")}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
