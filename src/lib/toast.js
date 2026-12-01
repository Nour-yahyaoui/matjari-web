// src/lib/toast.js
// Thin wrapper over react-hot-toast that de-duplicates identical messages
// fired in quick succession — the app used to stack two toasts for one action.
import toast from "react-hot-toast";

const recent = new Map();
const DEDUP_MS = 2500;

function push(kind, message, options = {}) {
  if (!message) return;
  const now = Date.now();
  const key = `${kind}:${message}`;
  const last = recent.get(key);
  if (last && now - last < DEDUP_MS) return; // already shown, skip the duplicate
  recent.set(key, now);
  return toast[kind](message, options);
}

export const toastSuccess = (message, options) => push("success", message, options);
export const toastError = (message, options) => push("error", message, options);
export const toastInfo = (message, options) => push("info", message, options);
export const toastLoading = (message, options) => push("loading", message, options);

export default {
  success: toastSuccess,
  error: toastError,
  info: toastInfo,
  loading: toastLoading,
  dismiss: toast.dismiss,
};
