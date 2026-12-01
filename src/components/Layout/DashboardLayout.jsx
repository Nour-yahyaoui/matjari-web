// src/components/Layout/DashboardLayout.jsx
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useAuth } from "../../contexts/AuthContext";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { serverStatus } = useAuth();

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col bg-paper">
      <Header onHamburgerClick={() => setSidebarOpen((o) => !o)} />

      {serverStatus === "unavailable" && (
        <div className="bg-danger text-white text-xs text-center py-1.5 flex items-center justify-center gap-2">
          <span>الخدمة غير متاحة حاليًا، يرجى المحاولة لاحقًا</span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar sits on the right — the app stays right-to-left, we never
            flip it. On mobile it slides in from the right as a drawer. */}
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden animate-fade-in"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 bg-paper p-4 sm:p-6 overflow-y-auto flex flex-col gap-5 sm:gap-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
