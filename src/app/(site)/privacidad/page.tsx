import type { Metadata } from "next";
import {
  PageShell,
  PendingNotice,
  Prose,
} from "@/components/layout/page-shell";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Política de privacidad",
  alternates: { canonical: "/privacidad" },
  robots: { index: false, follow: true },
};

export default function PrivacidadPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Política de privacidad"
      path="/privacidad"
      crumb="Privacidad"
    >
      <Prose>
        <PendingNotice>
          Borrador base conforme al RGPD (UE 2016/679) y la LOPDGDD 3/2018. Debe
          completarse con los datos del responsable y revisarse por un
          profesional.
        </PendingNotice>

        <h2>Responsable del tratamiento</h2>
        <p>
          {site.legalName ?? "[Razón social — pendiente]"} ({site.name}), NIF{" "}
          {site.taxId ?? "[pendiente]"}. Contacto:{" "}
          {site.email ?? "[email — pendiente]"} · {site.phone.display}.
        </p>

        <h2>Qué datos tratamos</h2>
        <p>
          Este sitio web <strong>no tiene formularios</strong> ni recoge datos
          personales directamente. Cuando nos escribes por WhatsApp o nos
          llamas, tratamos los datos que nos facilitas (nombre, teléfono y el
          contenido de tu consulta) para atenderte.
        </p>

        <h2>Finalidad y base jurídica</h2>
        <ul>
          <li>
            Responder a tus consultas sobre vehículos y servicios
            (consentimiento / medidas precontractuales).
          </li>
        </ul>

        <h2>Servicios de terceros</h2>
        <ul>
          <li>
            <strong>WhatsApp</strong> (Meta): al pulsar los botones de WhatsApp
            se abre su aplicación; se aplica su política de privacidad.
          </li>
          <li>
            <strong>Google Maps</strong>: el mapa solo se carga si pulsas
            «Cargar mapa».
          </li>
        </ul>

        <h2>Conservación y derechos</h2>
        <p>
          Conservaremos tus datos el tiempo necesario para atender tu consulta y
          cumplir obligaciones legales. Puedes ejercer tus derechos de acceso,
          rectificación, supresión, oposición, limitación y portabilidad
          escribiendo al responsable, y reclamar ante la Agencia Española de
          Protección de Datos (aepd.es).
        </p>
      </Prose>
    </PageShell>
  );
}
