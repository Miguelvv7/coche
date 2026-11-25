import type { ReactNode } from "react";
import { breadcrumbJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/ui/json-ld";
import { SectionHeading } from "@/components/ui/section-heading";

export function PageShell({
  eyebrow,
  title,
  intro,
  path,
  crumb,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  path: string;
  crumb: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="container-x pb-16 pt-32 sm:pt-40">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title}>
          {intro}
        </SectionHeading>
      </div>
      {children}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Inicio", path: "/" },
          { name: crumb, path },
        ])}
      />
    </>
  );
}

/** Contenedor para textos largos (legales, etc.). */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="container-x pb-24">
      <div className="max-w-3xl space-y-5 leading-relaxed text-paper/85 [&_a]:text-paper [&_a]:underline [&_h2]:display [&_h2]:mt-12 [&_h2]:text-3xl [&_h2]:text-paper [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-paper">
        {children}
      </div>
    </div>
  );
}

/** Aviso visible de contenido pendiente de validar (no se oculta para no aparentar que es definitivo). */
export function PendingNotice({ children }: { children: ReactNode }) {
  return (
    <div
      role="note"
      className="rounded-md border-l-2 border-red bg-graphite p-4 text-sm text-metal"
    >
      <strong className="text-paper">Pendiente de revisión: </strong>
      {children}
    </div>
  );
}
