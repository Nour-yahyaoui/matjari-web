"use client";

// src/components/Layout/DashboardLayout.jsx
// App-shell for authenticated pages: header + collapsible/resizable sidebar +
// main content. Written for the Next.js App Router — receives `children`.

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

        <main className="flex-1 bg-canvas p-4 sm:p-6 overflow-y-auto flex flex-col gap-5 sm:gap-6 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
