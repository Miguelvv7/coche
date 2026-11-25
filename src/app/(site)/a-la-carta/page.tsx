import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { WhatsApp } from "@/components/ui/icons";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Vehículos a la carta",
  description:
    "¿No encuentras el coche que buscas? Cuéntale a JCL Automoción (Peñaflor, Sevilla) qué vehículo tienes en mente y te informamos sobre el servicio de búsqueda a la carta.",
  alternates: { canonical: "/a-la-carta" },
};

const steps = [
  {
    t: "Cuéntanos qué buscas",
    d: "Marca, modelo, versión, año, kilómetros, combustible, cambio, color, presupuesto… lo que tengas claro.",
  },
  {
    t: "Te informamos",
    d: "Te explicamos cómo funciona el servicio de búsqueda a la carta para tu caso.",
  },
  {
    t: "Hablamos",
    d: "Resolvemos tus dudas por WhatsApp, por teléfono o en persona en Peñaflor.",
  },
];

export default function ALaCartaPage() {
  return (
    <PageShell
      eyebrow="Servicio a la carta"
      title={
        <>
          ¿No encuentras el coche <span className="text-red">que buscas?</span>
        </>
      }
      intro={
        <p>
          Cuéntanos qué vehículo tienes en mente y te informamos sobre nuestro
          servicio de búsqueda a la carta.
        </p>
      }
      path="/a-la-carta"
      crumb="A la carta"
    >
      <div className="container-x pb-24">
        <ol className="grid border-l border-t border-white/10 md:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.t}
              className="border-b border-r border-white/10 p-6 sm:p-8"
            >
              <span className="text-sm font-semibold text-red">
                Paso {i + 1}
              </span>
              <h2 className="mt-3 text-xl font-semibold">{s.t}</h2>
              <p className="mt-3 text-metal">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12">
          <ButtonLink
            href={whatsappUrl(whatsappMessages.aLaCarta)}
            external
            icon={<WhatsApp className="size-4" />}
          >
            Cuéntanos qué buscas
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
