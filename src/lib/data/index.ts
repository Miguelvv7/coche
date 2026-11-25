import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isInStock, isPublic, type Vehicle } from "@/lib/vehicles/types";
import {
  dataDriver,
  type MediaStorage,
  type VehicleRepository,
} from "./repository";
import { localRepository, localStorage } from "./local";
import { supabaseRepository, supabaseStorage } from "./supabase";
import { demoEnabled, demoVehicles } from "@/lib/demo/vehicles";

export const VEHICLES_TAG = "vehicles";

export function repo(): VehicleRepository {
  return dataDriver() === "supabase" ? supabaseRepository : localRepository;
}
export function storage(): MediaStorage {
  return dataDriver() === "supabase" ? supabaseStorage : localStorage;
}

/* ───────────── Lecturas públicas (cacheadas, se invalidan al guardar desde el panel) ───────────── */

/** Vehículos publicados (cualquier estado: disponible, reservado, vendido, próximamente). */
export async function getPublicVehicles(): Promise<Vehicle[]> {
  "use cache";
  cacheTag(VEHICLES_TAG);
  cacheLife("hours");
  const all = await repo().listAll();
  const real = all.filter(isPublic);
  // Modo demostración (DEMO_VEHICLES=1): añade vehículos de EJEMPLO etiquetados.
  return demoEnabled() ? [...real, ...demoVehicles] : real;
}

export async function getFeaturedVehicles(limit = 6): Promise<Vehicle[]> {
  const all = await getPublicVehicles();
  const stock = all.filter((v) => isInStock(v) || v.status === "proximamente");
  const featured = stock.filter((v) => v.featured);
  const rest = stock.filter((v) => !v.featured);
  const byDate = (a: Vehicle, b: Vehicle) =>
    Date.parse(b.publishedAt ?? b.createdAt) -
    Date.parse(a.publishedAt ?? a.createdAt);
  return [...featured.sort(byDate), ...rest.sort(byDate)].slice(0, limit);
}

export type SlugLookup =
  | { kind: "found"; vehicle: Vehicle }
  | { kind: "redirect"; slug: string }
  | { kind: "missing" };

/**
 * Busca por slug. Si el slug cambió (o se escribió mal) pero el sufijo de id coincide,
 * devuelve una redirección permanente al slug correcto.
 */
export async function findPublicVehicleBySlug(
  slug: string,
): Promise<SlugLookup> {
  const all = await getPublicVehicles();
  const exact = all.find((v) => v.slug === slug);
  if (exact) return { kind: "found", vehicle: exact };
  const suffix = slug.split("-").pop() ?? "";
  if (/^[0-9a-f]{6}$/.test(suffix)) {
    const match = all.find((v) => v.id.replace(/-/g, "").startsWith(suffix));
    if (match) return { kind: "redirect", slug: match.slug };
  }
  return { kind: "missing" };
}

export async function getRelatedVehicles(
  v: Vehicle,
  limit = 3,
): Promise<Vehicle[]> {
  const all = (await getPublicVehicles()).filter(
    (o) => o.id !== v.id && isInStock(o),
  );
  const score = (o: Vehicle) =>
    (o.make === v.make ? 3 : 0) +
    (o.category === v.category ? 2 : 0) +
    (v.price && o.price && Math.abs(o.price - v.price) / v.price < 0.25
      ? 2
      : 0);
  return all.sort((a, b) => score(b) - score(a)).slice(0, limit);
}
