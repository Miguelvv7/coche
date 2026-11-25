import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { repo } from "@/lib/data";
import { requireAdminPage } from "@/lib/auth/session";
import { visibilityLabel } from "@/lib/vehicles/types";
import { VehicleDetailView } from "@/components/vehicles/vehicle-detail";

export const metadata: Metadata = { title: "Vista previa" };

async function Preview({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const v = await repo().getById(id);
  if (!v) notFound();
  return (
    <>
      <div className="sticky top-0 z-50 bg-red px-4 py-2 text-center font-medium text-xs text-white">
        Vista previa · {visibilityLabel[v.visibility]} — así se verá la ficha
      </div>
      <VehicleDetailView v={v} related={[]} />
    </>
  );
}

export default function Page(
  props: PageProps<"/admin/vehiculos/[id]/vista-previa">,
) {
  return (
    <>
      <Suspense
        fallback={<div className="p-8 text-sm text-mute">Cargando…</div>}
      >
        <Preview params={props.params} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
