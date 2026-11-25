import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { repo } from "@/lib/data";
import { dataDriver } from "@/lib/data/repository";
import { requireAdminPage } from "@/lib/auth/session";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminVehicleList } from "@/components/admin/vehicle-list";
import { btn } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Vehículos" };

async function Dashboard() {
  const email = await requireAdminPage();
  const vehicles = (await repo().listAll()).sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
  const counts = {
    publicados: vehicles.filter((v) => v.visibility === "publicado").length,
    disponibles: vehicles.filter(
      (v) => v.visibility === "publicado" && v.status === "disponible",
    ).length,
    borradores: vehicles.filter((v) => v.visibility === "borrador").length,
    vendidos: vehicles.filter((v) => v.status === "vendido").length,
  };
  return (
    <>
      <AdminHeader email={email} />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-5xl">Vehículos</h1>
            <p className="mt-2 text-sm text-mute">
              Almacenamiento:{" "}
              {dataDriver() === "supabase" ? "Supabase" : "local (servidor)"}
            </p>
          </div>
          <Link href="/admin/vehiculos/nuevo" className={btn.primary}>
            + Añadir vehículo
          </Link>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-4">
          {Object.entries(counts).map(([k, n]) => (
            <div key={k} className="bg-ink p-4">
              <dt className="text-sm text-metal">{k}</dt>
              <dd className="mt-1 font-medium text-2xl">{n}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8">
          <AdminVehicleList vehicles={vehicles} />
        </div>
      </main>
    </>
  );
}

export default function AdminPage() {
  return (
    <>
      <Suspense
        fallback={<div className="p-8 text-sm text-mute">Cargando…</div>}
      >
        <Dashboard />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
