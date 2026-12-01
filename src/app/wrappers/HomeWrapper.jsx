"use client";
import AuthShell from "@/components/AuthShell";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function HomeWrapper() {
  const { isAuthenticated, initializing } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initializing) return;
    router.replace(isAuthenticated ? "/dashboard" : "/login");
  }, [isAuthenticated, initializing, router]);

  return (
    <AuthShell>
      <div className="h-screen w-full flex items-center justify-center bg-canvas">
        <div className="animate-fade-in text-muted text-sm">Matjari</div>
      </div>
    </AuthShell>
  );
}
