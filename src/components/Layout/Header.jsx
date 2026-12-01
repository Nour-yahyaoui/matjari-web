// src/components/Layout/Header.jsx
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import Icon from "../UI/Icon";
import Bidi from "../UI/Bidi";
import { planLabel } from "../../lib/constants";
import { initials, formatDate } from "../../lib/format";

export default function Header({ onHamburgerClick }) {
  const { theme, toggleTheme } = useTheme();
  const { user, permissions, logout } = useAuth();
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

  const name = user?.fullName || user?.name || "مستخدم";

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    // Barcode-looking strings go straight to the POS scanner; everything else
    // to the product catalogue's search.
    navigate(/^\d+$/.test(q) ? `/sales?scan=${encodeURIComponent(q)}` : `/products?search=${encodeURIComponent(q)}`);
    setQuery("");
  };

  return (
    <header className="flex items-center justify-between gap-3 px-4 sm:px-6 h-16 bg-surface border-b border-rule shadow-sm z-20 flex-shrink-0">
      {/* Logo + hamburger */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onHamburgerClick}
          aria-label="القائمة"
          className="lg:hidden text-ink-2 hover:text-ink rounded-md p-2 hover:bg-sunken transition-colors"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="w-9 h-9 rounded-md bg-rail text-white flex items-center justify-center shadow-sm">
          <Icon name="store" size={18} />
        </div>
        <span className="text-base font-semibold text-ink hidden sm:block truncate max-w-[160px]">
          <Bidi text={user?.storeName || "متجري"} />
        </span>
      </div>

      {/* Search */}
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
          placeholder="ابحث عن منتج، عميل، أو فاتورة..."
          aria-label="بحث"
          className="w-full px-10 py-2 bg-surface-2 border border-rule rounded-md text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
        />
      </form>

      {/* Right cluster */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
          title={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
          className="text-ink-2 hover:text-ink rounded-md p-2 hover:bg-sunken transition-colors"
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
        </button>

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
            <div className="w-8 h-8 rounded-full bg-rail text-white flex items-center justify-center text-xs font-bold border border-rule">
              {initials(name)}
            </div>
            <Icon name="chevronRight" size={14} className="text-muted" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute end-0 top-full mt-2 w-64 bg-surface border border-rule rounded-lg shadow-md p-4 animate-pop-in z-40"
            >
              <div className="text-xs space-y-1.5 mb-3 pb-3 border-b border-rule">
                <div className="flex justify-between gap-2 text-muted">
                  <span>الخطة</span>
                  <span className="font-semibold text-accent">
                    <Bidi text={permissions?.planName || planLabel(user?.planType) || "—"} />
                  </span>
                </div>
                {permissions?.planExpiry && (
                  <div className="flex justify-between gap-2 text-muted">
                    <span>تنتهي في</span>
                    <span className="font-semibold text-ink tabular">{formatDate(permissions.planExpiry)}</span>
                  </div>
                )}
                {permissions?.daysLeft != null && (
                  <div
                    className={`text-center mt-1 text-[11px] ${
                      permissions.daysLeft <= 7 ? "text-danger" : "text-success"
                    }`}
                  >
                    متبقي {permissions.daysLeft} يومًا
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
                <Icon name="logout" size={16} /> تسجيل الخروج
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
