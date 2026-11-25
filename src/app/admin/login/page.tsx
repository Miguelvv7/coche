import type { Metadata } from "next";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { redirect } from "next/navigation";
import { adminConfigured, getAdmin } from "@/lib/auth/session";
import { Logo } from "@/components/ui/logo";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Acceso" };

async function LoginGate() {
  if (await getAdmin()) redirect("/admin");
  if (!adminConfigured()) {
    return (
      <p
        role="alert"
        className="border-l-2 border-red bg-graphite p-4 text-sm text-metal"
      >
        El panel todavía no está configurado. Define <code>ADMIN_EMAIL</code>,{" "}
        <code>ADMIN_PASSWORD_HASH</code> y <code>SESSION_SECRET</code> (ver
        README).
      </p>
    );
  }
  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <>
      <div className="flex min-h-dvh items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-10 flex items-center gap-3">
            <Logo size={48} variant="mark" />
            <div>
              <p className="display text-2xl">Panel JCL</p>
              <p className="eyebrow">Gestión de stock</p>
            </div>
          </div>
          <Suspense fallback={<div className="h-64" />}>
            <LoginGate />
          </Suspense>
        </div>
      </div>
      <DynamicMarker />
    </>
  );
}
