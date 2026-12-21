import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogPage } from "@/components/vehicles/catalog-page";
import { getPublicVehicles } from "@/lib/data";
import { TYPE_PAGES } from "@/lib/vehicles/landings";
import { isInStock } from "@/lib/vehicles/types";

export function generateStaticParams() {
  return Object.keys(TYPE_PAGES).map((tipo) => ({ tipo }));
}

const find = (tipo: string) =>
  Object.hasOwn(TYPE_PAGES, tipo) ? TYPE_PAGES[tipo] : null;

export async function generateMetadata({
  params,
}: PageProps<"/vehiculos/tipo/[tipo]">): Promise<Metadata> {
  const { tipo } = await params;
  const page = find(tipo);
  if (!page) return { title: "No encontrado", robots: { index: false } };
  const hasStock = (await getPublicVehicles()).some(
    (v) => isInStock(v) && !v.demo && v.category === page.category,
  );
  return {
    title: page.title,
    description: page.intro,
    alternates: { canonical: `/vehiculos/tipo/${tipo}` },
    openGraph: { url: `/vehiculos/tipo/${tipo}`, title: page.title },
    // Una página sin coches no debe estar en Google
    robots: hasStock ? undefined : { index: false, follow: true },
  };
}

export default async function TypePage({
  params,
}: PageProps<"/vehiculos/tipo/[tipo]">) {
  const { tipo } = await params;
  const page = find(tipo);
  if (!page) notFound();
  const path = `/vehiculos/tipo/${tipo}`;
  return (
    <CatalogPage
      title={page.title.replace(" (Sevilla)", "")}
      intro={page.intro}
      path={path}
      crumbs={[
        { name: "Vehículos", path: "/vehiculos" },
        { name: page.name, path },
      ]}
      only={(v) => v.category === page.category}
    />
  );
}
