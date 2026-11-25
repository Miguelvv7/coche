import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { repo } from "@/lib/data";
import { dataDriver } from "@/lib/data/repository";
import { requireAdminPage } from "@/lib/auth/session";
import { vehicleFullName } from "@/lib/vehicles/types";
import { AdminHeader } from "@/components/admin/admin-header";
import { VehicleForm } from "@/components/admin/vehicle-form";

export const metadata: Metadata = { title: "Editar vehículo" };

async function EditVehicle({ params }: { params: Promise<{ id: string }> }) {
  const email = await requireAdminPage();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const vehicle = await repo().getById(id);
  if (!vehicle) notFound();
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
        <h1 className="display mt-3 text-4xl sm:text-5xl">
          {vehicleFullName(vehicle)}
        </h1>
        {vehicle.visibility === "publicado" && (
          <p className="mt-2 text-sm text-mute">
            URL pública:{" "}
            <Link
              href={`/vehiculos/${vehicle.slug}`}
              target="_blank"
              className="underline"
            >
              /vehiculos/{vehicle.slug}
            </Link>
          </p>
        )}
        <div className="mt-8">
          <VehicleForm
            key={vehicle.updatedAt}
            vehicle={vehicle}
            directVideoUpload={dataDriver() === "supabase"}
          />
        </div>
      </main>
    </>
  );
}

export default function Page(props: PageProps<"/admin/vehiculos/[id]">) {
  return (
    <>
      <Suspense
        fallback={<div className="p-8 text-sm text-mute">Cargando…</div>}
      >
        <EditVehicle params={props.params} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
