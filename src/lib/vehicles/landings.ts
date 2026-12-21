import { slugify } from "./format";
import type { Category, Vehicle } from "./types";

/** Páginas propias por tipo de coche: en Google, un filtro con «?categoria=» no posiciona. */
export const TYPE_PAGES: Record<
  string,
  { category: Category; name: string; title: string; intro: string }
> = {
  seminuevos: {
    category: "seminuevo",
    name: "Seminuevos",
    title: "Coches seminuevos en Peñaflor (Sevilla)",
    intro:
      "Coches recientes y con pocos kilómetros, revisados y con garantía mecánica. Puedes verlos en persona en nuestra nave de Peñaflor.",
  },
  ocasion: {
    category: "ocasion",
    name: "Ocasión",
    title: "Coches de segunda mano en Peñaflor (Sevilla)",
    intro:
      "Coches de ocasión para distintos presupuestos, revisados antes de entregarlos y con garantía mecánica.",
  },
  "km-0": {
    category: "km0",
    name: "Km 0",
    title: "Coches Km 0 en Peñaflor (Sevilla)",
    intro:
      "Coches ya matriculados y prácticamente sin uso. Míralos en persona en Peñaflor o pregúntanos por WhatsApp.",
  },
};

export const typeSlug = (c: Category) =>
  Object.keys(TYPE_PAGES).find((k) => TYPE_PAGES[k].category === c)!;

export const makeSlug = (make: string) => slugify(make);

/** Marcas presentes en la lista, con el nombre tal y como se escribió en el panel. */
export function makesOf(vehicles: Vehicle[]): { slug: string; name: string }[] {
  const map = new Map<string, string>();
  for (const v of vehicles)
    if (!map.has(makeSlug(v.make))) map.set(makeSlug(v.make), v.make);
  return [...map]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}
