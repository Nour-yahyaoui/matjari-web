"use client";

// src/views/Renew.jsx
import { useNavigate } from "@/lib/router";
import Card from "@/components/UI/Card";
import Button from "@/components/UI/Button";
import Icon from "@/components/UI/Icon";
import { useI18n } from "@/i18n/I18nContext";

export default function Renew() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const handleWhatsApp = () => {
    const phone = "25739896";
    const message = encodeURIComponent(
      "السلام عليكم، أريد تجديد اشتراك متجري"
    );
    window.open(`https://wa.me/216${phone}?text=${message}`, "_blank");
  };

  const handleCall1 = () => window.location.href = "tel:+21625739896";
  const handleCall2 = () => window.location.href = "tel:+21658923247";

  const Action = ({ onClick, icon, iconBg, iconColor, title, subtitle }) => (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "1rem",
        background: "var(--surface)",
        border: "1px solid var(--rule)",
        borderRadius: "var(--radius-lg)",
        cursor: "pointer",
        transition: "background 0.15s",
        textAlign: "start",
      }}
      className="renew-action"
    >
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: iconBg,
            color: iconColor,
          }}
        >
          <Icon name={icon} size={18} />
        </div>
        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text)" }}>
            {title}
          </p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{subtitle}</p>
        </div>
      </div>
      <Icon name="arrowLeft" size={18} style={{ transform: "rotate(180deg)", color: "var(--muted)" }} />
    </button>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--canvas)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: "460px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "var(--radius-xl)",
              background: "var(--accent)",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <Icon name="refresh" size={28} />
          </div>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "var(--text)",
              marginTop: "1rem",
              fontFamily: "var(--font-cairo, var(--font-inter), sans-serif)",
            }}
          >
            {t("renew.title") || "تجديد الاشتراك"}
          </h1>
          <p style={{ fontSize: "0.85rem", color: "var(--muted)", marginTop: "0.25rem" }}>
            {t("renew.subtitle") || "اختر طريقة التجديد المناسبة لك"}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <Action
            onClick={handleWhatsApp}
            icon="messageCircle"
            iconBg="var(--success-soft)"
            iconColor="var(--success)"
            title={t("renew.whatsapp") || "واتساب"}
            subtitle={t("renew.whatsappDesc") || "تواصل عبر واتساب"}
          />
          <Action
            onClick={handleCall1}
            icon="phone"
            iconBg="var(--accent-soft)"
            iconColor="var(--accent)"
            title={t("renew.call1") || "اتصال — 25 739 896"}
            subtitle={t("renew.call1Desc") || "اتصل على هذا الرقم"}
          />
          <Action
            onClick={handleCall2}
            icon="phone"
            iconBg="var(--accent-soft)"
            iconColor="var(--accent)"
            title={t("renew.call2") || "اتصال — 58 923 247"}
            subtitle={t("renew.call2Desc") || "اتصل على هذا الرقم"}
          />
        </div>

        {/* Back */}
        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Button
            onClick={() => navigate("/login")}
            variant="ghost"
            className="w-full"
          >
            {t("common.back") || "رجوع"}
          </Button>
        </div>
      </div>
    </div>
  );
}
