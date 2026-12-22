const eur = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
  // Sin esto, en español «4500» no lleva punto y «12.000» sí
  useGrouping: "always",
});
const num = new Intl.NumberFormat("es-ES", {
  maximumFractionDigits: 0,
  useGrouping: "always",
});

export function formatPrice(price: number | null): string {
  return price == null ? "Consultar precio" : eur.format(price);
}

export function formatKm(km: number): string {
  return `${num.format(km)} km`;
}

export function formatNumber(n: number): string {
  return num.format(n);
}

/** "Audi Q5 2.0 TDI" → "audi-q5-2-0-tdi" */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/** Slug único y estable: marca-modelo-version-<6 primeros caracteres del id>. */
export function vehicleSlug(v: {
  make: string;
  model: string;
  version: string | null;
  id: string;
}): string {
  const base = slugify([v.make, v.model, v.version].filter(Boolean).join(" "));
  const suffix = v.id.replace(/-/g, "").slice(0, 6).toLowerCase();
  return `${base || "vehiculo"}-${suffix}`;
}
