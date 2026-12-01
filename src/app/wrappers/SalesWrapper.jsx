"use client";
import { Suspense } from "react";
import AppShell from "@/components/AppShell";
import Sales from "@/views/Sales";
export default function SalesWrapper() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-6 text-muted text-sm">Loading…</div>}>
        <Sales />
      </Suspense>
    </AppShell>
  );
}
