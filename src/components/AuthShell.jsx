"use client";

// src/components/AuthShell.jsx
// Context providers for the public auth pages (login, register, renew):
// Query, Theme, i18n, Auth + Toaster. No ProtectedRoute / DashboardLayout.

import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { BidiStyles } from "@/components/BidiStyles";
import { queryClient } from "@/lib/queryClient";

export default function AuthShell({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <BidiStyles />
            {children}
            <Toaster
              position="top-start"
              toastOptions={{
                duration: 3500,
                style: {
                  background: "var(--surface)",
                  color: "var(--ink)",
                  border: "1px solid var(--rule)",
                  borderRadius: "var(--radius-md)",
                  fontSize: "14px",
                },
                success: {
                  iconTheme: { primary: "var(--success)", secondary: "#fff" },
                },
                error: {
                  iconTheme: { primary: "var(--danger)", secondary: "#fff" },
                },
              }}
            />
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
