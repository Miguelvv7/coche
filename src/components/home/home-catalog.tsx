import { SectionHeading } from "@/components/ui/section-heading";
import { CatalogBlock } from "@/components/vehicles/catalog-block";

/** Catálogo completo en la portada, justo debajo del hero (zona clara, estilo showroom). */
export function HomeCatalog() {
  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-title"
      className="scroll-mt-16 border-t border-white/5 bg-ink text-paper"
    >
      <div className="container-x py-16 sm:py-24">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Stock"
            title={<span id="catalogo-title">Coches en venta</span>}
          >
            <p>
              Seminuevos, ocasión y Km 0 para ver en persona en Peñaflor.
              Filtra, guarda tus favoritos y pregúntanos por WhatsApp.
            </p>
          </SectionHeading>
        </div>
        <CatalogBlock />
      </div>
    </section>
  );
}
