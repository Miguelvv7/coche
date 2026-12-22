/** Lee «8,3 l/100 km (ciclo mixto)» → 8.3. Devuelve null si no hay un dato claro en litros. */
export function parseLitres(consumption: string | null): number | null {
  const m = consumption?.match(/(\d{1,2}(?:[.,]\d{1,2})?)\s*l\s*\/\s*100/i);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return n > 0 && n < 40 ? n : null;
}

/** Gasto mensual de combustible en euros. */
export function monthlyFuelCost(
  litresPer100: number,
  kmPerMonth: number,
  pricePerLitre: number,
): number {
  return (litresPer100 * kmPerMonth * pricePerLitre) / 100;
}
