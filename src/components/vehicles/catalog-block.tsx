import { Suspense } from "react";
import { getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";
import type { Vehicle } from "@/lib/vehicles/types";
import { applyFilters } from "@/lib/vehicles/filters";
import { Catalog } from "./catalog";
import { EmptyStock } from "./empty-stock";
import { VehicleCard } from "./vehicle-card";

/** Catálogo (filtros + ordenación + tarjetas). */
export async function CatalogBlock({
  only,
}: {
  /** Limita el catálogo (páginas por marca o tipo). */
  only?: (v: Vehicle) => boolean;
}) {
  const vehicles = (await getPublicVehicles())
    .filter(only ?? (() => true))
    .map((v) => toLite(v));
  if (vehicles.length === 0)
    return (
      <div className="bg-ink text-paper">
        <EmptyStock />
      </div>
    );
  const initial = applyFilters(vehicles, { sort: "recientes" });
  return (
    <Suspense
      fallback={
        // HTML inicial (y sin JavaScript): stock ordenado por fecha
        <ul className="grid gap-5 sm:grid-cols-2 lg:ml-[calc(320px+2.5rem)] xl:grid-cols-3">
          {initial.map((v, i) => (
            <li key={v.id}>
              <VehicleCard v={v} priority={i < 2} />
            </li>
          ))}
        </ul>
      }
    >
      <Catalog vehicles={vehicles} />
    </Suspense>
  );
}
