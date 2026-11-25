import type { Metadata } from "next";
import {
  PageShell,
  PendingNotice,
  Prose,
} from "@/components/layout/page-shell";
import { fullAddressLine, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Aviso legal",
  alternates: { canonical: "/aviso-legal" },
  robots: { index: false, follow: true },
};

const pending = (v: string | null, label: string) =>
  v ?? `[${label} — pendiente]`;

export default function AvisoLegalPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Aviso legal"
      path="/aviso-legal"
      crumb="Aviso legal"
    >
      <Prose>
        <PendingNotice>
          Borrador base. Debe completarse con los datos registrales reales del
          titular y ser revisado por un profesional antes de considerarse
          definitivo.
        </PendingNotice>

        <h2>Titular del sitio web</h2>
        <p>
          En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE) se informa
          de los datos del titular:
        </p>
        <ul>
          <li>
            <strong>Denominación:</strong>{" "}
            {pending(site.legalName, "Razón social")}
          </li>
          <li>
            <strong>Nombre comercial:</strong> {site.name}
          </li>
          <li>
            <strong>NIF/CIF:</strong> {pending(site.taxId, "NIF/CIF")}
          </li>
          <li>
            <strong>Domicilio:</strong> {fullAddressLine()}
          </li>
          <li>
            <strong>Teléfono:</strong> {site.phone.display}
          </li>
          <li>
            <strong>Email:</strong> {pending(site.email, "Email")}
          </li>
          <li>
            <strong>Datos registrales:</strong> [Registro Mercantil, tomo,
            folio, hoja — pendiente, si aplica]
          </li>
        </ul>

        <h2>Objeto</h2>
        <p>
          Este sitio web informa sobre los vehículos y servicios de {site.name}.
          La información de cada vehículo (precio, kilómetros, equipamiento,
          disponibilidad) es orientativa y puede cambiar; confírmala siempre con
          nosotros antes de cualquier operación. Este sitio no permite
          formalizar compras ni reservas online.
        </p>

        <h2>Propiedad intelectual</h2>
        <p>
          Los contenidos, fotografías, logotipos y diseño de este sitio
          pertenecen a su titular o se usan con autorización. Queda prohibida su
          reproducción sin permiso.
        </p>

        <h2>Responsabilidad</h2>
        <p>
          El titular no se hace responsable del uso que terceros hagan de la
          información publicada ni de los contenidos de sitios externos
          enlazados (WhatsApp, Instagram, Google Maps).
        </p>
      </Prose>
    </PageShell>
  );
}
