"use client";

// src/components/AppShell.jsx
// Complete client-side shell for authenticated pages: all context providers
// (Query, Theme, i18n, Auth) + ProtectedRoute + DashboardLayout + Toaster.
//
// Each protected page route renders <AppShell><Page /></AppShell> so the
// provider context is in the SAME client tree as the page — this avoids the
// Next.js "{children} through a server layout" context-boundary problem that
// left useQueryClient()/useAuth() without a provider during the build.

import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { I18nProvider } from "@/i18n/I18nContext";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/Layout/DashboardLayout";
import { BidiStyles } from "@/components/BidiStyles";
import { queryClient } from "@/lib/queryClient";

export default function AppShell({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <BidiStyles />
            <ProtectedRoute>
              <DashboardLayout>{children}</DashboardLayout>
            </ProtectedRoute>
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
