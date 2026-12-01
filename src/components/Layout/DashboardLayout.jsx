"use client";

// src/components/Layout/DashboardLayout.jsx
// Mobile-first app shell: sidebar is off-canvas by default, content fills
// the screen. Desktop enhancements (persistent sidebar, wider padding) layer
// on at sm/md/lg breakpoints.

import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { serverStatus } = useAuth();

  return (
    <div className="h-screen w-full overflow-hidden flex flex-col bg-canvas">
      <Header onHamburgerClick={() => setSidebarOpen((o) => !o)} />

      {serverStatus === "unavailable" && (
        <div className="bg-danger text-white text-xs text-center py-1.5 flex items-center justify-center gap-2">
          <span>{serverStatus === "unavailable" ? "Service indisponible" : ""}</span>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar mobileOpen={sidebarOpen} onCloseMobile={() => setSidebarOpen(false)} />

        <main className="flex-1 bg-canvas p-3 sm:p-4 md:p-6 overflow-y-auto flex flex-col gap-3 sm:gap-5 md:gap-6 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
