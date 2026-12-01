"use client";
import AuthShell from "@/components/AuthShell";
import Register from "@/views/Register";
export default function RegisterWrapper() {
  return (
    <AuthShell>
      <Register />
    </AuthShell>
  );
}
