import type { Metadata } from "next";
import { Feed } from "@/components/vehicles/feed";
import { getPublicVehicles } from "@/lib/data";
import { toLite } from "@/lib/vehicles/lite";
import { applyFilters } from "@/lib/vehicles/filters";

export const metadata: Metadata = {
  title: "Fotos de los coches en venta",
  description:
    "Recorre los coches de JCL Automoción a pantalla completa: desliza para pasar al siguiente, guarda los que te gusten y pregunta por WhatsApp.",
  alternates: { canonical: "/descubrir" },
};

export default async function DiscoverPage() {
  const vehicles = applyFilters(await getPublicVehicles(), {
    sort: "recientes",
  })
    .filter((v) => v.images.length > 0)
    .map((v) => toLite(v, 8));
  return <Feed vehicles={vehicles} />;
}
