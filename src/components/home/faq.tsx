import { fullAddressLine, site } from "@/config/site";
import { JsonLd } from "@/components/ui/json-ld";
import { SectionHeading } from "@/components/ui/section-heading";

/** Preguntas frecuentes con respuestas basadas solo en datos verificados (AEO). */
export function faqItems() {
  return [
    {
      q: "¿Dónde está JCL Automoción?",
      a: `En ${fullAddressLine()}. Puedes abrir la ubicación exacta en Google Maps desde el apartado «Visítanos».`,
    },
    {
      q: "¿Qué vehículos vende JCL Automoción?",
      a: "Vehículos seminuevos, de ocasión (segunda mano), Km 0 y de importación, de distintas marcas. También ofrecemos un servicio de búsqueda de vehículos a la carta. Llevamos más de 20 años en la compraventa de coches.",
    },
    {
      q: "¿Los coches tienen garantía?",
      a: "Sí. Todos nuestros vehículos se entregan con garantía mecánica y una revisión completa previa. Pregúntanos las condiciones concretas de cada coche.",
    },
    {
      q: "¿Puedo encargar un coche a la carta?",
      a: "Sí. Cuéntanos por WhatsApp qué vehículo buscas y te informamos sobre nuestro servicio de búsqueda a la carta.",
    },
    {
      q: "¿Qué coches tenéis disponibles ahora mismo?",
      a: "Todos los vehículos publicados aparecen en la sección «Vehículos» con su estado actualizado (disponible, reservado o vendido), precio, año, kilómetros, combustible y cambio.",
    },
    {
      q: "¿Tenéis centro de lavado?",
      a: "Sí, en nuestras mismas instalaciones de Peñaflor. Consúltanos servicios y disponibilidad por WhatsApp o teléfono.",
    },
    {
      q: "¿Cómo puedo contactar con JCL Automoción?",
      a: `Por teléfono o WhatsApp en el ${site.phone.display}, por email en ${site.email}, o por Instagram (@jcl_automocion).`,
    },
  ];
}

export function Faq() {
  const items = faqItems();
  return (
    <section
      aria-labelledby="faq"
      className="cv-auto container-x py-24 sm:py-32"
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeading
            eyebrow="Dudas habituales"
            size="md"
            title={<span id="faq">Preguntas frecuentes</span>}
          />
        </div>
        <div className="grid gap-3 lg:col-span-8">
          {items.map((it) => (
            <details
              key={it.q}
              className="group rounded-xl border border-white/10 bg-graphite px-5 transition-colors open:border-white/20 hover:border-white/20 sm:px-6"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[1.05rem] [&::-webkit-details-marker]:hidden">
                <h3 className="font-semibold">{it.q}</h3>
                <span aria-hidden="true" className="relative inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-white/5 transition-colors group-open:bg-red">
                  <span className="absolute h-[1.5px] w-3.5 bg-paper" />
                  <span className="absolute h-[1.5px] w-3.5 rotate-90 bg-paper transition-transform group-open:rotate-0" />
                </span>
              </summary>
              <p className="pb-6 pr-10 leading-relaxed text-metal">{it.a}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: items.map((it) => ({
            "@type": "Question",
            name: it.q,
            acceptedAnswer: { "@type": "Answer", text: it.a },
          })),
        }}
      />
    </section>
  );
}
