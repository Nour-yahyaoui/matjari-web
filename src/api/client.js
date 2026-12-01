// src/api/client.js
import axios from "axios";

// Call the backend directly via NEXT_PUBLIC_BACKEND_URL (defaults to the
// production backend). This bypasses the Next.js rewrite layer entirely,
// avoiding ERR_TOO_MANY_REDIRECTS loops on Vercel where both apps handle /api/*.
const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "https://matjari-backend.vercel.app";

const api = axios.create({
  baseURL: BACKEND,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Attach the bearer token to every request.
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = window.localStorage.getItem("pos_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalise every error into a predictable shape: { message, status, raw }.
// The backend returns { success: false, error: "..." } on failures, so we pull
// that error string out here and surface it consistently to the caller.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status || 0;
    const payload = error?.response?.data;
    let message = error?.message || "حدث خطأ غير متوقع";

    if (payload && typeof payload === "object") {
      message = payload.error || payload.message || message;
    } else if (typeof payload === "string" && payload) {
      message = payload;
    }

    // On 401 the session is gone — clear local auth and let the app redirect.
    if (status === 401 && typeof window !== "undefined") {
      window.localStorage.removeItem("pos_token");
      window.localStorage.removeItem("pos_user");
      window.localStorage.removeItem("pos_permissions");
      if (!window.location.pathname.startsWith("/login")) {
        // Soft redirect — the ProtectedRoute / auth guard handles the rest.
        window.location.assign("/login");
      }
    }

    const normalised = new Error(message);
    normalised.status = status;
    normalised.payload = payload;
    normalised.raw = error;
    return Promise.reject(normalised);
  }
);

// ✅ ALWAYS RETURN PRIMARY - NO HEALTH CHECK
export const checkServerHealth = async () => {
  return "primary";
};

export const getActiveServer = () => {
  return "primary";
};

export default api;
