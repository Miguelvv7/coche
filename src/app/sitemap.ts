import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getPublicVehicles } from "@/lib/data";
import { isInStock } from "@/lib/vehicles/types";

/** Sitemap dinámico: solo páginas públicas y vehículos reales en stock (no vendidos, borradores ni archivados). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const vehicles = (await getPublicVehicles()).filter(
    (v) => isInStock(v) && !v.demo,
  );
  const pages = [
    "",
    "/vehiculos",
    "/a-la-carta",
    "/centro-de-lavado",
    "/sobre-nosotros",
    "/contacto",
  ].map((p) => ({
    url: `${site.url}${p}`,
    changeFrequency:
      p === "/vehiculos" || p === ""
        ? ("daily" as const)
        : ("monthly" as const),
    priority: p === "" ? 1 : p === "/vehiculos" ? 0.9 : 0.6,
  }));
  return [
    ...pages,
    ...vehicles.map((v) => ({
      url: `${site.url}/vehiculos/${v.slug}`,
      lastModified: new Date(v.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: v.images
        .slice(0, 5)
        .map((i) => (i.url.startsWith("http") ? i.url : `${site.url}${i.url}`)),
    })),
  ];
}
