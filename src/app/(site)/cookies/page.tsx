import type { Metadata } from "next";
import {
  PageShell,
  PendingNotice,
  Prose,
} from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "Política de cookies",
  alternates: { canonical: "/cookies" },
  robots: { index: false, follow: true },
};

export default function CookiesPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Política de cookies"
      path="/cookies"
      crumb="Cookies"
    >
      <Prose>
        <PendingNotice>
          Si en el futuro se añade analítica o publicidad (Google Analytics,
          Meta Pixel…), será obligatorio un banner de consentimiento previo y
          actualizar esta página.
        </PendingNotice>
        <p>
          Este sitio{" "}
          <strong>no utiliza cookies de analítica ni de publicidad</strong>.
          Solo usa almacenamiento técnico imprescindible:
        </p>
        <ul>
          <li>
            <strong>sessionStorage «jcl-intro-seen»</strong>: recuerda durante
            la sesión que ya has visto la animación de entrada. Se borra al
            cerrar el navegador.
          </li>
          <li>
            <strong>
              localStorage «jcl-favoritos», «jcl-comparar» y «jcl-vistos»
            </strong>
            : guardan en tu navegador los coches que marcas, los que comparas y
            los últimos que has visto. No nos llegan a nosotros; puedes borrarlos
            desde los ajustes del navegador.
          </li>
          <li>
            <strong>Cookie «jcl_admin»</strong>: solo para el personal
            autorizado que accede al panel de administración (sesión segura).
          </li>
        </ul>
        <p>
          El mapa de Google solo se carga si pulsas «Cargar mapa»; a partir de
          ese momento Google puede instalar sus propias cookies según su
          política.
        </p>
      </Prose>
    </PageShell>
  );
}
