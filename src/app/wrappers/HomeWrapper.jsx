"use client";
import AuthShell from "@/components/AuthShell";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

// Inner component rendered INSIDE AuthShell so useAuth() gets the real
// AuthProvider context (not the safe default).
function Redirector() {
  const { isAuthenticated, initializing } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;
    router.replace(isAuthenticated ? "/dashboard" : "/login");
  }, [isAuthenticated, initializing, router]);

  return (
    <div className="h-screen w-full flex items-center justify-center bg-canvas">
      <div className="animate-fade-in text-muted text-sm">Matjari</div>
    </div>
  );
}

export default function HomeWrapper() {
  return (
    <AuthShell>
      <Redirector />
    </AuthShell>
  );
}
