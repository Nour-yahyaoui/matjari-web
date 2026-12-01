"use client";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import Products from "@/views/Products";
export default function ProductsWrapper() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-6 text-muted text-sm">Loading…</div>}>
        <Products />
      </Suspense>
    </AppShell>
  );
}
