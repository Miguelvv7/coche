import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/ui/json-ld";
import { getPublicVehicles } from "@/lib/data";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/jsonld";
import { makesOf, TYPE_PAGES } from "@/lib/vehicles/landings";
import { isInStock, type Vehicle } from "@/lib/vehicles/types";
import { CatalogBlock } from "./catalog-block";

/** Página de catálogo: el general, por tipo o por marca. */
export async function CatalogPage({
  title,
  intro,
  path,
  crumbs,
  only,
}: {
  title: ReactNode;
  intro: string;
  path: string;
  crumbs: { name: string; path: string }[];
  only?: (v: Vehicle) => boolean;
}) {
  const stock = (await getPublicVehicles()).filter(isInStock);
  const listed = (only ? stock.filter(only) : stock).filter((v) => !v.demo);
  const makes = makesOf(stock);
  const links = [
    { href: "/vehiculos", label: "Todos" },
    ...Object.entries(TYPE_PAGES)
      .filter(([, t]) => stock.some((v) => v.category === t.category))
      .map(([slug, t]) => ({
        href: `/vehiculos/tipo/${slug}`,
        label: t.name,
      })),
    ...makes.map((m) => ({
      href: `/vehiculos/marca/${m.slug}`,
      label: m.name,
    })),
  ];
  return (
    <>
      <div className="container-x pb-5 pt-24 sm:pt-36">
        <h1 className="display text-[clamp(3.8rem,15vw,7.5rem)] !leading-[0.85]">
          {title}
        </h1>
        <p className="mt-4 max-w-xl leading-relaxed text-metal">{intro}</p>
        {links.length > 2 && (
          <nav aria-label="Tipos y marcas" className="mt-5">
            <ul className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {links.map((l) => (
                <li key={l.href} className="shrink-0">
                  <Link
                    href={l.href}
                    aria-current={l.href === path ? "page" : undefined}
                    className="inline-flex min-h-11 items-center border-b-2 border-transparent font-medium text-paper/65 hover:text-white aria-[current=page]:border-red-hi aria-[current=page]:text-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      <section
        aria-label="Catálogo"
        className="container-x pb-16 sm:pb-24 lg:pt-4"
      >
        <CatalogBlock only={only} />
      </section>
      <JsonLd
        data={[
          breadcrumbJsonLd([{ name: "Inicio", path: "/" }, ...crumbs]),
          ...(listed.length ? [itemListJsonLd(listed)] : []),
        ]}
      />
    </>
  );
}
