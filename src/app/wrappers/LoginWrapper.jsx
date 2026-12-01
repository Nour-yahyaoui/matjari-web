"use client";
import AuthShell from "@/components/AuthShell";
import Login from "@/views/Login";
export default function LoginWrapper() {
  return (
    <AuthShell>
      <Login />
    </AuthShell>
  );
}
