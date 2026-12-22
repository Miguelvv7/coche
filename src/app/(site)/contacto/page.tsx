import type { Metadata } from "next";
import { Faq } from "@/components/home/faq";
import { Visit } from "@/components/home/sections";
import { PageShell } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";
import { Phone, WhatsApp } from "@/components/ui/icons";
import { site } from "@/config/site";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Contacta con JCL Automoción en Peñaflor (Sevilla): teléfono y WhatsApp ${site.phone.display}. Ubicación en el Polígono Industrial El Majuelo.`,
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Estamos para ayudarte"
      title="Contacto"
      intro={
        <p>
          La forma más rápida de hablar con nosotros es WhatsApp. También puedes
          llamarnos o venir a vernos.
        </p>
      }
      path="/contacto"
      crumb="Contacto"
    >
      <div className="container-x flex flex-col gap-3 pb-20 sm:flex-row">
        <ButtonLink
          href={whatsappUrl(whatsappMessages.general)}
          external
          icon={<WhatsApp className="size-4" />}
        >
          Escribir por WhatsApp
        </ButtonLink>
        <ButtonLink
          href={telUrl}
          variant="light"
          icon={<Phone className="size-4" />}
        >
          Llamar al {site.phone.display}
        </ButtonLink>
        <ButtonLink href={site.social.instagram} external variant="ghost">
          Instagram
        </ButtonLink>
      </div>
      <Visit />
      <Faq />
    </PageShell>
  );
}
