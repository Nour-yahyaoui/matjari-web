"use client";
import { useI18n } from "@/i18n/I18nContext";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        padding: "2rem",
        fontFamily: "var(--font-inter), system-ui, sans-serif",
        background: "var(--canvas)",
        color: "var(--text)",
      }}
    >
      <div
        style={{
          fontSize: "4rem",
          fontWeight: 700,
          color: "var(--accent)",
          fontFamily: "var(--font-jetbrains, monospace)",
        }}
      >
        404
      </div>
      <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>{t("notFoundTitle")}</h1>
      <p style={{ color: "var(--muted)", maxWidth: "400px", textAlign: "center" }}>
        {t("notFoundDesc")}
      </p>
      <a
        href="/dashboard"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: "0.75rem 1.5rem",
          background: "var(--accent)",
          color: "#fff",
          borderRadius: "var(--radius-md)",
          textDecoration: "none",
          fontWeight: 500,
        }}
      >
        {t("notFoundHome")}
      </a>
    </div>
  );
}
