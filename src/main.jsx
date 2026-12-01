import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { CSS, ROOT_CSS } from "bidi-kit";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";

// Inject bidi-kit's mixed-direction rules once, at boot.
const bidiStyle = document.createElement("style");
bidiStyle.id = "bidi-kit-styles";
bidiStyle.textContent = CSS + ROOT_CSS;
document.head.append(bidiStyle);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 30_000,
    },
  },
});

const toastStyle = `
  .toast-host { z-index: 9999; }
  .toast {
    background: var(--surface);
    color: var(--ink);
    border: 1px solid var(--rule);
    border-radius: 10px;
    box-shadow: var(--shadow-md);
    font-size: 13px;
    font-weight: 500;
    padding: 10px 14px !important;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .toast-success { border-left: 3px solid var(--success); }
  .toast-error   { border-left: 3px solid var(--danger); }
  .toast-info    { border-left: 3px solid var(--info); }
  .toast-loading { border-left: 3px solid var(--accent); }
  .toast-icon { display: inline-flex; }
  @media (prefers-reduced-motion: reduce) {
    .toast { animation: none !important; }
  }
`;
const toastStyleEl = document.createElement("style");
toastStyleEl.textContent = toastStyle;
document.head.append(toastStyleEl);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <App />
            <Toaster
              position="top-start"
              toastOptions={{ duration: 3200, style: {} }}
            />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </StrictMode>
);
