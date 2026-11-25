import type { Metadata } from "next";
import { directionsUrl, fullAddressLine } from "@/config/site";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { WhatsApp } from "@/components/ui/icons";
import { whatsappMessages, whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Centro de lavado en Peñaflor",
  description:
    "Centro de lavado de JCL Automoción en el Polígono Industrial El Majuelo, Peñaflor (Sevilla). Consulta servicios y disponibilidad por WhatsApp.",
  alternates: { canonical: "/centro-de-lavado" },
};

export default function LavadoPage() {
  return (
    <PageShell
      eyebrow="Servicios"
      title="Centro de lavado"
      intro={
        <p>
          En nuestras instalaciones de Peñaflor contamos con centro de lavado.
          Escríbenos y te contamos los servicios disponibles, precios y
          horarios.
        </p>
      }
      path="/centro-de-lavado"
      crumb="Centro de lavado"
    >
      <div className="container-x pb-24">
        <dl className="grid gap-px bg-white/10 sm:grid-cols-2">
          <div className="bg-ink p-6 sm:p-8">
            <dt className="text-sm text-metal">Dónde</dt>
            <dd className="mt-3 text-lg">{fullAddressLine()}</dd>
          </div>
          <div className="bg-ink p-6 sm:p-8">
            <dt className="text-sm text-metal">Servicios y precios</dt>
            <dd className="mt-3 text-lg text-metal">
              Consúltanos directamente: te informamos sin compromiso.
            </dd>
          </div>
        </dl>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <ButtonLink
            href={whatsappUrl(whatsappMessages.lavado)}
            external
            icon={<WhatsApp className="size-4" />}
          >
            Consultar lavado
          </ButtonLink>
          <ButtonLink href={directionsUrl} external variant="ghost">
            Cómo llegar
          </ButtonLink>
        </div>
      </div>
    </PageShell>
  );
}
