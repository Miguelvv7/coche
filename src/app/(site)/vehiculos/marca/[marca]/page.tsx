import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogPage } from "@/components/vehicles/catalog-page";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { getPublicVehicles } from "@/lib/data";
import { makeSlug } from "@/lib/vehicles/landings";
import { isInStock } from "@/lib/vehicles/types";

async function stockOf(marca: string) {
  return (await getPublicVehicles()).filter(
    (v) => isInStock(v) && makeSlug(v.make) === marca,
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/vehiculos/marca/[marca]">): Promise<Metadata> {
  const { marca } = await params;
  const cars = await stockOf(marca);
  if (!cars.length) return { title: "Sin stock", robots: { index: false } };
  const make = cars[0].make;
  const models = [...new Set(cars.map((v) => v.model))].slice(0, 5).join(", ");
  return {
    title: `${make} de segunda mano en Sevilla`,
    description: `${make} en venta en JCL Automoción, Peñaflor (Sevilla): ${models}. Revisados y con garantía mecánica.`,
    alternates: { canonical: `/vehiculos/marca/${marca}` },
    openGraph: { url: `/vehiculos/marca/${marca}` },
    robots: cars.some((v) => !v.demo)
      ? undefined
      : { index: false, follow: true },
  };
}

async function MakeCatalog({ params }: { params: Promise<{ marca: string }> }) {
  const { marca } = await params;
  const cars = await stockOf(marca);
  if (!cars.length) notFound();
  const make = cars[0].make;
  const path = `/vehiculos/marca/${marca}`;
  return (
    <CatalogPage
      title={`${make} en venta`}
      intro={`Los ${make} que tenemos ahora mismo en Peñaflor, Sevilla. Revisados y con garantía mecánica.`}
      path={path}
      crumbs={[
        { name: "Vehículos", path: "/vehiculos" },
        { name: make, path },
      ]}
      only={(v) => makeSlug(v.make) === marca}
    />
  );
}

export default function MakePage(props: PageProps<"/vehiculos/marca/[marca]">) {
  return (
    <>
      <Suspense
        fallback={
          <div className="container-x min-h-[80vh] pt-28" aria-busy="true" />
        }
      >
        <MakeCatalog params={props.params} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
