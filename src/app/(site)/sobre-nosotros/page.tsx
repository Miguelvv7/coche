import type { Metadata } from "next";
import Image from "next/image";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { fullAddressLine, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description:
    "JCL Automoción: concesionario de coches de ocasión, seminuevos, Km 0 e importación en Peñaflor (Sevilla) con más de 20 años de experiencia. Garantía mecánica y trato personal.",
  alternates: { canonical: "/sobre-nosotros" },
};

/** Valores publicados por el propio negocio en jclautomocion.com (parafraseados). */
const values = [
  {
    t: "Transparencia",
    d: "Precios claros, el historial de cada vehículo a tu disposición y sin letra pequeña.",
  },
  {
    t: "Garantía mecánica",
    d: "Todos nuestros coches se entregan con garantía mecánica y una revisión completa previa.",
  },
  {
    t: "Atención personal",
    d: "Te asesoramos según lo que necesitas, sin prisas y por el canal que prefieras.",
  },
  {
    t: "Bien comunicados",
    d: "En Peñaflor, con acceso cómodo desde Sevilla capital y los pueblos de la zona.",
  },
];

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="Sobre nosotros"
      title="Más de 20 años vendiendo coches en Peñaflor"
      intro={
        <p>
          En JCL Automoción nos dedicamos a la compraventa de vehículos
          seminuevos, de ocasión, Km 0 y de importación. Trabajamos con una
          amplia red de proveedores y revisamos cada coche antes de entregarlo,
          porque queremos que quien nos compra un coche vuelva a confiar en
          nosotros.
        </p>
      }
      path="/sobre-nosotros"
      crumb="Sobre nosotros"
    >
      <div className="container-x pb-24">
        {site.media.showroomPhoto && (
          <figure className="mb-14">
            <div className="relative aspect-[739/357] w-full max-w-4xl overflow-hidden rounded-xl bg-graphite">
              <Image
                src={site.media.showroomPhoto}
                alt="Fachada de JCL Automoción en el Polígono Industrial El Majuelo de Peñaflor"
                fill
                sizes="(min-width: 1024px) 56rem, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-metal">
              Nuestras instalaciones: {fullAddressLine()}
            </figcaption>
          </figure>
        )}

        <ul className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <li key={v.t} className="bg-ink p-6 sm:p-8">
              <h2 className="text-xl font-semibold">{v.t}</h2>
              <p className="mt-3 leading-relaxed text-metal">{v.d}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/vehiculos">Ver vehículos</ButtonLink>
          <ButtonLink href="/contacto" variant="ghost">
            Contactar
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
