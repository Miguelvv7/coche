import {
  CATEGORIES,
  categoryLabel,
  fuelLabel,
  transmissionLabel,
  FUELS,
  STATUSES,
  TRANSMISSIONS,
  type Category,
  type Fuel,
  type Status,
  type Transmission,
  type Vehicle,
} from "./types";

export type SortKey =
  "recientes" | "precio-asc" | "precio-desc" | "km-asc" | "anio-desc";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "recientes", label: "Más recientes" },
  { value: "precio-asc", label: "Precio más bajo" },
  { value: "precio-desc", label: "Precio más alto" },
  { value: "km-asc", label: "Menos kilómetros" },
  { value: "anio-desc", label: "Año más reciente" },
];

export type Filters = {
  /** Búsqueda libre: marca, modelo, versión, año, combustible, color… */
  q?: string;
  make?: string;
  model?: string;
  priceMin?: number;
  priceMax?: number;
  kmMin?: number;
  kmMax?: number;
  yearMin?: number;
  yearMax?: number;
  powerMin?: number;
  powerMax?: number;
  seats?: number;
  fuel?: Fuel;
  transmission?: Transmission;
  category?: Category;
  /** Por defecto se muestran disponibles, reservados y próximamente (no vendidos). */
  status?: Status;
  sort: SortKey;
};

/** Estados mostrados cuando el usuario no filtra por estado. */
export const DEFAULT_STATUSES: Status[] = [
  "disponible",
  "reservado",
  "proximamente",
];

const toInt = (v: string | null) => {
  if (v == null || v.trim() === "") return undefined;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};
const oneOf = <T extends string>(
  list: readonly T[],
  v: string | null,
): T | undefined =>
  v != null && (list as readonly string[]).includes(v) ? (v as T) : undefined;

export function parseFilters(params: URLSearchParams): Filters {
  const q = params.get("q");
  return {
    q: q && q.trim() ? q.slice(0, 80) : undefined,
    make: params.get("marca")?.trim() || undefined,
    model: params.get("modelo")?.trim() || undefined,
    priceMin: toInt(params.get("precioMin")),
    priceMax: toInt(params.get("precioMax")),
    kmMin: toInt(params.get("kmMin")),
    kmMax: toInt(params.get("kmMax")),
    yearMin: toInt(params.get("anioMin")),
    yearMax: toInt(params.get("anioMax")),
    powerMin: toInt(params.get("cvMin")),
    powerMax: toInt(params.get("cvMax")),
    seats: toInt(params.get("plazas")),
    fuel: oneOf(FUELS, params.get("combustible")),
    transmission: oneOf(TRANSMISSIONS, params.get("cambio")),
    category: oneOf(CATEGORIES, params.get("categoria")),
    status: oneOf(STATUSES, params.get("estado")),
    sort:
      oneOf(
        [
          "recientes",
          "precio-asc",
          "precio-desc",
          "km-asc",
          "anio-desc",
        ] as const,
        params.get("orden"),
      ) ?? "recientes",
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  const set = (k: string, v: string | number | undefined) => {
    if (v !== undefined && v !== "") p.set(k, String(v));
  };
  set("q", f.q);
  set("marca", f.make);
  set("modelo", f.model);
  set("precioMin", f.priceMin);
  set("precioMax", f.priceMax);
  set("kmMin", f.kmMin);
  set("kmMax", f.kmMax);
  set("anioMin", f.yearMin);
  set("anioMax", f.yearMax);
  set("cvMin", f.powerMin);
  set("cvMax", f.powerMax);
  set("plazas", f.seats);
  set("combustible", f.fuel);
  set("cambio", f.transmission);
  set("categoria", f.category);
  set("estado", f.status);
  if (f.sort !== "recientes") p.set("orden", f.sort);
  return p;
}

export function countActiveFilters(f: Filters): number {
  const { sort: _sort, ...rest } = f;
  void _sort;
  return Object.values(rest).filter((v) => v !== undefined).length;
}

/** Resume los filtros en una frase («Audi, hasta 20.000 €, diésel») para pedir un aviso por WhatsApp. */
export function describeFilters(f: Filters): string {
  const n = (x: number) => x.toLocaleString("es-ES", { useGrouping: "always" });
  const range = (
    min: number | undefined,
    max: number | undefined,
    unit: string,
    fmt: (x: number) => string = n,
  ) =>
    min !== undefined && max !== undefined
      ? `de ${fmt(min)} a ${fmt(max)}${unit}`
      : min !== undefined
        ? `desde ${fmt(min)}${unit}`
        : max !== undefined
          ? `hasta ${fmt(max)}${unit}`
          : null;
  return [
    f.q?.trim(),
    [f.make, f.model].filter(Boolean).join(" "),
    f.category ? categoryLabel[f.category] : null,
    range(f.priceMin, f.priceMax, " €"),
    range(f.kmMin, f.kmMax, " km"),
    range(f.yearMin, f.yearMax, "", (y) => `el año ${y}`),
    range(f.powerMin, f.powerMax, " CV"),
    f.seats ? `${f.seats} plazas` : null,
    f.fuel ? fuelLabel[f.fuel].toLowerCase() : null,
    f.transmission
      ? `cambio ${transmissionLabel[f.transmission].toLowerCase()}`
      : null,
  ]
    .filter(Boolean)
    .join(", ");
}

const eq = (a: string, b: string) =>
  a.localeCompare(b, "es", { sensitivity: "base" }) === 0;

/** Minúsculas y sin tildes, para que "diesel" encuentre "Diésel". */
export const normalizeText = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function searchableText(v: Vehicle): string {
  return normalizeText(
    [
      v.make,
      v.model,
      v.version,
      v.reference,
      v.year,
      fuelLabel[v.fuel],
      transmissionLabel[v.transmission],
      categoryLabel[v.category],
      v.color,
      v.powerCv ? `${v.powerCv} cv` : null,
    ]
      .filter(Boolean)
      .join(" "),
  );
}

/** Cada palabra buscada debe aparecer en algún dato del coche. */
export function matchesQuery(v: Vehicle, q: string | undefined): boolean {
  const words = normalizeText(q ?? "").split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = searchableText(v);
  return words.every((w) => text.includes(w));
}

export function applyFilters(vehicles: Vehicle[], f: Filters): Vehicle[] {
  const result = vehicles.filter((v) => {
    if (!matchesQuery(v, f.q)) return false;
    if (f.status ? v.status !== f.status : !DEFAULT_STATUSES.includes(v.status))
      return false;
    if (f.make && !eq(v.make, f.make)) return false;
    if (f.model && !eq(v.model, f.model)) return false;
    // Los vehículos sin precio ("Consultar") no se excluyen por filtros de precio mínimo,
    // pero sí cuando se pone un máximo (no podemos garantizar que entren en el presupuesto).
    if (f.priceMin !== undefined && v.price !== null && v.price < f.priceMin)
      return false;
    if (f.priceMax !== undefined && (v.price === null || v.price > f.priceMax))
      return false;
    if (f.kmMin !== undefined && v.km < f.kmMin) return false;
    if (f.kmMax !== undefined && v.km > f.kmMax) return false;
    if (f.yearMin !== undefined && v.year < f.yearMin) return false;
    if (f.yearMax !== undefined && v.year > f.yearMax) return false;
    // Sin potencia documentada no se puede garantizar el rango → se excluye al filtrar por potencia.
    if (
      f.powerMin !== undefined &&
      (v.powerCv == null || v.powerCv < f.powerMin)
    )
      return false;
    if (
      f.powerMax !== undefined &&
      (v.powerCv == null || v.powerCv > f.powerMax)
    )
      return false;
    if (f.seats !== undefined && v.seats !== f.seats) return false;
    if (f.fuel && v.fuel !== f.fuel) return false;
    if (f.transmission && v.transmission !== f.transmission) return false;
    if (f.category && v.category !== f.category) return false;
    return true;
  });
  return sortVehicles(result, f.sort);
}

const dateOf = (v: Vehicle) => Date.parse(v.publishedAt ?? v.createdAt) || 0;

export function sortVehicles(list: Vehicle[], sort: SortKey): Vehicle[] {
  const copy = [...list];
  const priceAsc = (a: Vehicle, b: Vehicle) =>
    (a.price ?? Number.POSITIVE_INFINITY) -
    (b.price ?? Number.POSITIVE_INFINITY);
  switch (sort) {
    case "precio-asc":
      return copy.sort(priceAsc);
    case "precio-desc":
      return copy.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    case "km-asc":
      return copy.sort((a, b) => a.km - b.km);
    case "anio-desc":
      return copy.sort((a, b) => b.year - a.year || dateOf(b) - dateOf(a));
    default:
      return copy.sort((a, b) => dateOf(b) - dateOf(a));
  }
}

/**
 * Opciones disponibles para cada filtro, calculadas a partir del stock real,
 * para no mostrar nunca opciones sin resultados.
 */
export function facetOptions(vehicles: Vehicle[]) {
  const uniq = <T>(arr: T[]) => [...new Set(arr)];
  const sortEs = (a: string, b: string) => a.localeCompare(b, "es");
  const makes = uniq(vehicles.map((v) => v.make)).sort(sortEs);
  const modelsByMake: Record<string, string[]> = {};
  for (const m of makes) {
    modelsByMake[m] = uniq(
      vehicles.filter((v) => eq(v.make, m)).map((v) => v.model),
    ).sort(sortEs);
  }
  const prices = vehicles
    .map((v) => v.price)
    .filter((p): p is number => p !== null);
  const years = vehicles.map((v) => v.year);
  return {
    makes,
    modelsByMake,
    fuels: FUELS.filter((f) => vehicles.some((v) => v.fuel === f)),
    transmissions: TRANSMISSIONS.filter((t) =>
      vehicles.some((v) => v.transmission === t),
    ),
    categories: CATEGORIES.filter((c) =>
      vehicles.some((v) => v.category === c),
    ),
    statuses: STATUSES.filter((s) => vehicles.some((v) => v.status === s)),
    priceRange: prices.length
      ? ([Math.min(...prices), Math.max(...prices)] as const)
      : null,
    yearRange: years.length
      ? ([Math.min(...years), Math.max(...years)] as const)
      : null,
    seats: [
      ...new Set(
        vehicles.map((v) => v.seats).filter((s): s is number => s != null),
      ),
    ].sort((a, b) => a - b),
    powerRange: (() => {
      const p = vehicles
        .map((v) => v.powerCv)
        .filter((x): x is number => x != null);
      return p.length ? ([Math.min(...p), Math.max(...p)] as const) : null;
    })(),
    maxKm: vehicles.length ? Math.max(...vehicles.map((v) => v.km)) : null,
  };
}
export type Facets = ReturnType<typeof facetOptions>;
