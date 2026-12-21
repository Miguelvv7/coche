import { parseLitres } from "./consumption";
import { formatKm, formatNumber, formatPrice } from "./format";
import {
  drivetrainLabel,
  envLabelText,
  fuelLabel,
  transmissionLabel,
  type Vehicle,
} from "./types";

export type CompareRow = {
  label: string;
  values: (string | null)[];
  /** Índices con el mejor valor. Vacío si empatan todos o el dato no es comparable. */
  best: number[];
};

/** Índices del mejor valor numérico; ninguno si solo hay un dato o empatan todos. */
function bestOf(values: (number | null)[], prefer: "min" | "max"): number[] {
  const known = values.filter((v): v is number => v != null);
  if (known.length < 2 || new Set(known).size < 2) return [];
  const target = prefer === "min" ? Math.min(...known) : Math.max(...known);
  return values.flatMap((v, i) => (v === target ? [i] : []));
}

export function compareRows(cars: Vehicle[]): CompareRow[] {
  const num = (
    label: string,
    get: (v: Vehicle) => number | null,
    show: (v: Vehicle) => string | null,
    prefer: "min" | "max",
  ): CompareRow => ({
    label,
    values: cars.map(show),
    best: bestOf(cars.map(get), prefer),
  });
  const text = (
    label: string,
    show: (v: Vehicle) => string | null,
  ): CompareRow => ({ label, values: cars.map(show), best: [] });

  return [
    num("Precio", (v) => v.price, (v) => formatPrice(v.price), "min"),
    num("Año", (v) => v.year, (v) => String(v.year), "max"),
    num("Kilómetros", (v) => v.km, (v) => formatKm(v.km), "min"),
    num(
      "Potencia",
      (v) => v.powerCv,
      (v) => (v.powerCv ? `${v.powerCv} CV` : null),
      "max",
    ),
    num(
      "Consumo",
      (v) => parseLitres(v.consumption),
      (v) => v.consumption,
      "min",
    ),
    text("Combustible", (v) => fuelLabel[v.fuel]),
    text("Cambio", (v) => transmissionLabel[v.transmission]),
    text("Etiqueta", (v) => (v.envLabel ? envLabelText[v.envLabel] : null)),
    text("Plazas", (v) => (v.seats ? String(v.seats) : null)),
    text("Puertas", (v) => (v.doors ? String(v.doors) : null)),
    text("Tracción", (v) =>
      v.drivetrain ? drivetrainLabel[v.drivetrain] : null,
    ),
    text("Cilindrada", (v) =>
      v.displacementCc ? `${formatNumber(v.displacementCc)} cc` : null,
    ),
    text("Color", (v) => v.color),
  ].filter((r) => r.values.some((x) => x != null));
}
