import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { DynamicMarker } from "@/components/ui/dynamic-marker";
import { findPublicVehicleBySlug, getRelatedVehicles } from "@/lib/data";
import { formatKm, formatPrice } from "@/lib/vehicles/format";
import {
  categoryLabel,
  fuelLabel,
  transmissionLabel,
  vehicleFullName,
  vehicleName,
} from "@/lib/vehicles/types";
import { VehicleDetailView } from "@/components/vehicles/vehicle-detail";

export async function generateMetadata({
  params,
}: PageProps<"/vehiculos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const res = await findPublicVehicleBySlug(slug);
  if (res.kind !== "found")
    return { title: "Vehículo no encontrado", robots: { index: false } };
  const v = res.vehicle;
  const title = `${vehicleFullName(v)} ${v.year} — ${formatPrice(v.price)}`;
  const description = `${vehicleFullName(v)} de ${v.year} con ${formatKm(v.km)}, ${fuelLabel[v.fuel].toLowerCase()}, cambio ${transmissionLabel[
    v.transmission
  ].toLowerCase()}. ${categoryLabel[v.category]} en JCL Automoción, Peñaflor (Sevilla).`;
  const cover = v.images[0];
  return {
    title,
    description,
    alternates: { canonical: `/vehiculos/${v.slug}` },
    // Los vendidos se mantienen por información pero no se indexan.
    robots:
      v.status === "vendido" || v.demo
        ? { index: false, follow: true }
        : undefined,
    openGraph: {
      type: "website",
      url: `/vehiculos/${v.slug}`,
      title,
      description,
      images: cover
        ? [{ url: cover.url, alt: cover.alt || vehicleName(v) }]
        : undefined,
    },
  };
}

async function VehicleDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await findPublicVehicleBySlug(slug);
  if (res.kind === "redirect") permanentRedirect(`/vehiculos/${res.slug}`);
  if (res.kind === "missing") notFound();
  const related = await getRelatedVehicles(res.vehicle, 3);
  return <VehicleDetailView v={res.vehicle} related={related} />;
}

export default function VehiclePage(props: PageProps<"/vehiculos/[slug]">) {
  return (
    <>
      <Suspense
        fallback={
          <div className="container-x min-h-[80vh] pt-28" aria-busy="true" />
        }
      >
        <VehicleDetail params={props.params} />
      </Suspense>
      <DynamicMarker />
    </>
  );
}
