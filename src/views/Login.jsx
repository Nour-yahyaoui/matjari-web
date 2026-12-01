"use client";

// src/views/Login.jsx
import { useState } from "react";
import { Link, useNavigate } from "@/lib/router";
import { Input } from "@/components/UI/Field";
import Button from "@/components/UI/Button";
import Icon from "@/components/UI/Icon";
import toast from "@/lib/toast";
import { useAuth } from "@/contexts/AuthContext";
import { useI18n } from "@/i18n/I18nContext";
import { toErrorMessage } from "@/lib/payload";

const ROLES = [
  { value: "manager", icon: "userTie" },
  { value: "employee", icon: "user" },
];

export default function Login() {
  const { login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [role, setRole] = useState("manager");
  const [form, setForm] = useState({ phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Auto-prefix +216 if user entered only 8 digits
    let rawPhone = form.phone.trim().replace(/\s/g, "");
    if (!rawPhone.startsWith("+216") && rawPhone.length === 8) {
      rawPhone = `+216${rawPhone}`;
    }

    const payload = { login_type: role, phone: rawPhone };
    if (role === "employee") {
      payload.access_code = form.password;
    } else {
      payload.password = form.password;
    }

    try {
      await login(payload);
      navigate("/dashboard");
    } catch (err) {
      const message = toErrorMessage(err, t("login.error.invalid"));
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--canvas)",
        padding: "1rem",
      }}
    >
      <div style={{ width: "100%", maxWidth: "420px" }}>
        {/* Logo + title */}
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              background: "var(--accent)",
              color: "#fff",
              borderRadius: "var(--radius-xl)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <Icon name="store" size={22} />
          </div>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: "var(--text)",
              marginTop: "0.75rem",
              fontFamily: "var(--font-cairo, var(--font-inter), sans-serif)",
            }}
          >
            {t("app.name")}
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
            {t("login.subtitle")}
          </p>
        </div>

        {/* Register CTA */}
        <Link
          to="/register"
          style={{
            display: "block",
            width: "100%",
            textAlign: "center",
            padding: "0.6rem 1rem",
            fontSize: "0.8rem",
            fontWeight: 500,
            color: "var(--accent)",
            border: "1.5px solid var(--accent)",
            borderColor: "var(--accent)",
            borderRadius: "var(--radius-lg)",
            textDecoration: "none",
            transition: "background 0.15s",
            marginBottom: "1rem",
          }}
          className="auth-register-link"
        >
          <Icon name="store" size={14} className="inline-block me-1.5" />
          {t("login.register")}
        </Link>

        {/* Role selector */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0.5rem",
            marginBottom: "1.5rem",
          }}
        >
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRole(r.value)}
              style={{
                padding: "0.9rem",
                borderRadius: "var(--radius-lg)",
                border: `2px solid ${role === r.value ? "var(--accent)" : "var(--rule)"}`,
                background: role === r.value ? "var(--accent-soft)" : "transparent",
                transition: "all 0.15s",
                cursor: "pointer",
              }}
            >
              <Icon
                name={r.icon}
                size={20}
                style={{
                  color: role === r.value ? "var(--accent)" : "var(--muted)",
                }}
              />
              <p
                style={{
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  marginTop: "0.25rem",
                  color: role === r.value ? "var(--accent)" : "var(--muted)",
                }}
              >
                {t(`login.${r.value}`)}
              </p>
            </button>
          ))}
        </div>

        {/* Form card */}
        <div
          style={{
            background: "var(--surface)",
            borderRadius: "var(--radius-xl)",
            boxShadow: "var(--shadow-sm)",
            border: "1px solid var(--rule)",
            padding: "1.5rem",
          }}
        >
          <form onSubmit={handleSubmit}>
            <Input
              label={t("login.phone")}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="00 000 000"
              icon="phone"
              required
              hint={t("phone.autoPrefix")}
            />

            <div style={{ marginTop: "1rem" }}>
              <Input
                label={
                  role === "employee" ? t("login.accessCode") : t("login.password")
                }
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={role === "employee" ? "••••••" : "••••••••"}
                required
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t("common.hide") || "Hide" : t("common.show") || "Show"}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--muted)",
                      display: "flex",
                      alignItems: "center",
                      pointerEvents: "auto",
                    }}
                  >
                    <Icon name={showPassword ? "eyeOff" : "eye"} size={16} />
                  </button>
                }
              />
            </div>

            {error && (
              <div
                style={{
                  marginTop: "0.75rem",
                  padding: "0.6rem 0.8rem",
                  background: "var(--danger-soft)",
                  border: "1px solid var(--danger)",
                  borderColor: "var(--danger)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--danger)",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                  }}
                >
                  <Icon name="alert" size={14} /> {error}
                </p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full mt-4 py-2.5"
              loading={loading}
            >
              {t("login.submit")}
            </Button>
          </form>
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: "0.7rem",
            color: "var(--muted)",
            marginTop: "1.5rem",
          }}
        >
          © 2026 {t("app.name")} — {t("app.tagline")}
        </p>
      </div>
    </div>
  );
}
