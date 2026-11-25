import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { dataDriver } from "@/lib/data/repository";
import { requireAdminPage } from "@/lib/auth/session";
import { AdminHeader } from "@/components/admin/admin-header";
import { VehicleForm } from "@/components/admin/vehicle-form";

export const metadata: Metadata = { title: "Nuevo vehículo" };

async function NewVehicle() {
  const email = await requireAdminPage();
  return (
    <>
      <AdminHeader email={email} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link
          href="/admin"
          className="font-medium text-xs text-mute hover:text-white"
        >
          ← Volver
        </Link>
        <h1 className="display mt-3 text-5xl">Nuevo vehículo</h1>
        <div className="mt-8">
          <VehicleForm directVideoUpload={dataDriver() === "supabase"} />
        </div>
      </main>
    </>
  );
}

export default function Page() {
  return (
    <>
      <Suspense
        fallback={<div className="p-8 text-sm text-mute">Cargando…</div>}
      >
        <NewVehicle />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
