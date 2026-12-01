// src/lib/format.js
// Safe formatters — never throw on null/undefined/weird values.

export const toNumber = (val, fallback = 0) => {
  if (val === null || val === undefined || val === "") return fallback;
  if (typeof val === "number") return Number.isFinite(val) ? val : fallback;
  const n = Number(String(val).replace(/,/g, ""));
  return Number.isFinite(n) ? n : fallback;
};

/** 3-decimal money, as used across the app (د.ت). */
export const formatMoney = (val) => toNumber(val).toFixed(3);

/** Signed money, for net profit / movements. */
export const formatSignedMoney = (val) => {
  const n = toNumber(val);
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(3)}`;
};

/** Format a date string for display, Arabic locale, safe fallback. */
export const formatDate = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("ar-TN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

/** Format a date+time string for display. */
export const formatDateTime = (val) => {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("ar-TN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** Truncate a long id for display: last 6 chars, uppercase. */
export const shortId = (id) => {
  if (!id) return "—";
  return String(id).slice(-6).toUpperCase();
};

/** Initials for avatars. */
export const initials = (name) => {
  const n = (name || "U").trim();
  if (!n) return "U";
  const parts = n.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return n.charAt(0).toUpperCase();
};

/** Normalise a Tunisian phone to +216 form. */
export const normalizePhone = (raw) => {
  let p = String(raw || "").trim().replace(/\s/g, "");
  if (!p) return "";
  if (p.startsWith("+216")) return p;
  if (p.length === 8) return `+216${p}`;
  if (p.startsWith("216")) return `+${p}`;
  return p;
};
