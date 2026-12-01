// src/lib/payload.js
//
// Error-handling layer for outbound payloads.
//
// The backend rejects requests when an optional field is *missing*. This layer
// guarantees every field in a payload is present with a sensible "empty"
// default — an empty string for text, 0 for numbers, null for dates — so a
// blank optional input never turns into a backend validation error.
//
// Nothing here touches the backend; it only normalises what we send.

const isEmpty = (v) =>
  v === null || v === undefined || (typeof v === "string" && v.trim() === "");

/** Empty-safe text: always returns a string, never undefined. */
export const optText = (v, fallback = "") =>
  isEmpty(v) ? fallback : String(v).trim();

/** Empty-safe number: always returns a finite number. */
export const optNumber = (v, fallback = 0) => {
  if (isEmpty(v)) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

/** Empty-safe date: null when blank, else the ISO date string. */
export const optDate = (v) => (isEmpty(v) ? null : String(v));

/**
 * Fill a payload with defaults for any field that is missing/empty.
 *
 * @param {object} payload  the object to send
 * @param {object} defaults map of field -> default value
 * @returns a new object where every key in `defaults` is present
 */
export function withDefaults(payload, defaults = {}) {
  const out = { ...payload };
  for (const [key, def] of Object.entries(defaults)) {
    if (isEmpty(out[key])) {
      out[key] = typeof def === "function" ? def() : def;
    }
  }
  return out;
}

/**
 * Normalise a whole form object against a schema.
 * schema: { fieldName: "text" | "number" | "date" | value }
 * For "text"/"number"/"date" the empty default is "" / 0 / null.
 */
export function normalizeForm(form, schema = {}) {
  const out = {};
  for (const [key, type] of Object.entries(schema)) {
    const val = form?.[key];
    if (type === "number") out[key] = optNumber(val);
    else if (type === "date") out[key] = optDate(val);
    else out[key] = optText(val);
  }
  return out;
}

/** Turn a fetch/axios error into a human-readable Arabic message. */
export function toErrorMessage(err, fallback = "حدث خطأ غير متوقع") {
  if (!err) return fallback;
  if (err?.response?.data) {
    const d = err.response.data;
    if (typeof d === "string") return d;
    return d.error || d.message || d.detail || fallback;
  }
  if (err?.data?.error) return err.data.error;
  if (err?.message) return err.message;
  return fallback;
}
