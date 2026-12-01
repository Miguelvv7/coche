import type { Metadata } from "next";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/ui/json-ld";
import { SectionHeading } from "@/components/ui/section-heading";
import { CatalogBlock } from "@/components/vehicles/catalog-block";

export const metadata: Metadata = {
  title: "Coches de ocasión, seminuevos y Km 0 en stock",
  description:
    "Catálogo de vehículos de JCL Automoción en Peñaflor (Sevilla): coches de segunda mano, seminuevos y Km 0 con precio, año, kilómetros, combustible y cambio.",
  alternates: { canonical: "/vehiculos" },
  openGraph: { url: "/vehiculos" },
};

export default function VehiclesPage() {
  return (
    <>
      <div className="container-x pb-4 pt-32 sm:pt-40">
        <SectionHeading
          as="h1"
          eyebrow="Peñaflor, Sevilla"
          title={
            <>
              Vehículos <span className="text-red-hi">en venta</span>
            </>
          }
        >
          <p>
            Seminuevos, ocasión y Km 0. Filtra, compara, guarda tus favoritos y
            pregúntanos por cualquier coche por WhatsApp.
          </p>
        </SectionHeading>
      </div>
      <section aria-label="Catálogo" className="bg-ink text-paper">
        <div className="container-x pb-20 pt-10 sm:pb-28">
          <CatalogBlock />
        </div>
      </section>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: "Vehículos", path: "/vehiculos" },
        ])}
      />
    </>
  );
}
