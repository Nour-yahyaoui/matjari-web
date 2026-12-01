"use client";

// src/views/Register.jsx
import { useState } from "react";
import { Link, useNavigate } from "@/lib/router";
import { Input } from "@/components/UI/Field";
import Button from "@/components/UI/Button";
import Icon from "@/components/UI/Icon";
import toast from "@/lib/toast";
import { registerManager } from "@/api/endpoints";
import { useI18n } from "@/i18n/I18nContext";
import { toErrorMessage } from "@/lib/payload";

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 8) score++;
  if (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: "weak", color: "var(--danger)" };
  if (score === 2) return { score, label: "medium", label2: "medium", color: "var(--warning)" };
  return { score, label: "strong", label2: "strong", color: "var(--success)" };
}

export default function Register() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState({ score: 0, label: "", color: "var(--rule)" });
  const [form, setForm] = useState({
    store_name: "",
    owner_name: "",
    phone: "",
    email: "",
    address: "",
    password: "",
  });
  const [error, setError] = useState("");

  const handlePasswordChange = (value) => {
    setForm({ ...form, password: value });
    setStrength(passwordStrength(value));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Auto-prefix +216 if user entered only 8 digits
    let rawPhone = form.phone.trim().replace(/\s/g, "");
    if (!rawPhone.startsWith("+216") && rawPhone.length === 8) {
      rawPhone = `+216${rawPhone}`;
    }

    const payload = {
      store_name: form.store_name || "--",
      owner_name: form.owner_name || "--",
      phone: rawPhone,
      email: form.email || "--",
      address: form.address || "--",
      password: form.password,
    };

    try {
      await registerManager(payload);
      toast.success(t("register.success"));
      navigate("/dashboard");
    } catch (err) {
      const message = toErrorMessage(err, t("register.error.exists"));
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
      <div style={{ width: "100%", maxWidth: "440px" }}>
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
            {t("register.title")}
          </h1>
          <p style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
            {t("register.subtitle")}
          </p>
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
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <Input
                label={t("register.storeName")}
                value={form.store_name}
                onChange={(e) => setForm({ ...form, store_name: e.target.value })}
                placeholder={t("register.storeName")}
                icon="store"
                required
              />
              <Input
                label={t("register.ownerName")}
                value={form.owner_name}
                onChange={(e) => setForm({ ...form, owner_name: e.target.value })}
                placeholder={t("register.ownerName")}
                icon="userTie"
                required
              />
              <Input
                label={t("register.phone")}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="00 000 000"
                icon="phone"
                required
                hint={t("phone.autoPrefix")}
              />
              <Input
                label={t("register.email")}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                icon="mail"
              />
              <Input
                label={t("register.address")}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder={t("register.address")}
                icon="mapPin"
              />
              <div>
                <Input
                  label={t("register.password")}
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder="••••••••"
                  required
                  rightSlot={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide" : "Show"}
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
                {form.password && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      marginTop: "0.5rem",
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: "3px",
                        borderRadius: "2px",
                        background: "var(--rule)",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${(strength.score / 4) * 100}%`,
                          height: "100%",
                          background: strength.color,
                          transition: "width 0.2s",
                        }}
                      />
                    </div>
                    <span
                      style={{
                        fontSize: "0.7rem",
                        color: strength.color,
                        fontWeight: 500,
                      }}
                    >
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              {error && (
                <div
                  style={{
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

              <Button type="submit" className="w-full py-2.5" loading={loading}>
                {t("register.submit")}
              </Button>
            </div>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.25rem", fontSize: "0.8rem" }}>
          {t("register.haveAccount")}{" "}
          <Link
            to="/login"
            style={{ color: "var(--accent)", fontWeight: 500, textDecoration: "none" }}
          >
            {t("register.signIn")}
          </Link>
        </p>
        <p
          style={{
            textAlign: "center",
            fontSize: "0.7rem",
            color: "var(--muted)",
            marginTop: "1rem",
          }}
        >
          © 2026 {t("app.name")} — {t("app.tagline")}
        </p>
      </div>
    </div>
  );
}
