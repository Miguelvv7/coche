import type { Metadata } from "next";
import { CatalogPage } from "@/components/vehicles/catalog-page";

export const metadata: Metadata = {
  title: "Coches de ocasión, seminuevos y Km 0 en stock",
  description:
    "Catálogo de vehículos de JCL Automoción en Peñaflor (Sevilla): coches de segunda mano, seminuevos y Km 0 con precio, año, kilómetros, combustible y cambio.",
  alternates: { canonical: "/vehiculos" },
  openGraph: { url: "/vehiculos" },
};

export default function VehiclesPage() {
  return (
    <CatalogPage
      title={
        <>
          Coches <span className="text-red-hi">en venta</span>
        </>
      }
      intro="Seminuevos, ocasión y Km 0 en Peñaflor, Sevilla. Filtra, compara y pregúntanos por WhatsApp."
      path="/vehiculos"
      crumbs={[{ name: "Vehículos", path: "/vehiculos" }]}
    />
  );
}
