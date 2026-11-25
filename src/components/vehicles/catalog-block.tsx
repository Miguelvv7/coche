import { Suspense } from "react";
import { getPublicVehicles } from "@/lib/data";
import { applyFilters } from "@/lib/vehicles/filters";
import { Catalog } from "./catalog";
import { EmptyStock } from "./empty-stock";
import { VehicleCard } from "./vehicle-card";

/** Catálogo completo (filtros + ordenación + tarjetas). Se usa en la portada y en /vehiculos. */
export async function CatalogBlock() {
  const vehicles = await getPublicVehicles();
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
