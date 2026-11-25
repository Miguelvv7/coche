import { z } from "zod";

export const STATUSES = [
  "disponible",
  "reservado",
  "vendido",
  "proximamente",
] as const;
export const VISIBILITIES = ["borrador", "publicado", "archivado"] as const;
export const CATEGORIES = ["seminuevo", "ocasion", "km0"] as const;
export const FUELS = [
  "gasolina",
  "diesel",
  "hibrido",
  "hibrido_enchufable",
  "electrico",
  "glp",
  "gnc",
] as const;
export const TRANSMISSIONS = ["manual", "automatico"] as const;
export const DRIVETRAINS = ["delantera", "trasera", "total"] as const;
export const ENV_LABELS = ["0", "ECO", "C", "B", "sin_etiqueta"] as const;

export type Status = (typeof STATUSES)[number];
export type Visibility = (typeof VISIBILITIES)[number];
export type Category = (typeof CATEGORIES)[number];
export type Fuel = (typeof FUELS)[number];
export type Transmission = (typeof TRANSMISSIONS)[number];

export const statusLabel: Record<Status, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
  proximamente: "Próximamente",
};
export const visibilityLabel: Record<Visibility, string> = {
  borrador: "Borrador",
  publicado: "Publicado",
  archivado: "Archivado",
};
export const categoryLabel: Record<Category, string> = {
  seminuevo: "Seminuevo",
  ocasion: "Ocasión",
  km0: "Km 0",
};
export const fuelLabel: Record<Fuel, string> = {
  gasolina: "Gasolina",
  diesel: "Diésel",
  hibrido: "Híbrido",
  hibrido_enchufable: "Híbrido enchufable",
  electrico: "Eléctrico",
  glp: "GLP",
  gnc: "GNC",
};
export const transmissionLabel: Record<Transmission, string> = {
  manual: "Manual",
  automatico: "Automático",
};
export const drivetrainLabel: Record<(typeof DRIVETRAINS)[number], string> = {
  delantera: "Delantera",
  trasera: "Trasera",
  total: "Total (4x4)",
};
export const envLabelText: Record<(typeof ENV_LABELS)[number], string> = {
  "0": "0 emisiones",
  ECO: "ECO",
  C: "C",
  B: "B",
  sin_etiqueta: "Sin etiqueta",
};

export const mediaSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  /** Ruta interna en el almacenamiento (para borrar). */
  path: z.string().min(1),
  width: z.number().int().positive().nullable().default(null),
  height: z.number().int().positive().nullable().default(null),
  alt: z.string().max(200).default(""),
});
export type Media = z.infer<typeof mediaSchema>;

export const videoSchema = z.object({
  url: z.string().min(1),
  path: z.string().nullable().default(null),
  poster: z.string().nullable().default(null),
});
export type Video = z.infer<typeof videoSchema>;

const currentYear = new Date().getFullYear();
const optInt = (min: number, max: number) =>
  z.number().int().min(min).max(max).nullable().default(null);
const optText = (max: number) =>
  z.string().trim().max(max).nullable().default(null);

/** Campos editables desde el panel (validados en servidor). */
export const vehicleInputSchema = z
  .object({
    make: z.string().trim().min(1, "Indica la marca").max(60),
    model: z.string().trim().min(1, "Indica el modelo").max(80),
    version: optText(120),
    reference: optText(40),
    category: z.enum(CATEGORIES),
    status: z.enum(STATUSES),
    visibility: z.enum(VISIBILITIES),
    featured: z.boolean().default(false),
    /** Precio en euros (IVA incluido). null = "Consultar precio". */
    price: optInt(0, 5_000_000),
    /** Precio anterior (rebaja real). Se muestra tachado. Debe ser mayor que el precio actual. */
    previousPrice: optInt(0, 5_000_000),
    year: z
      .number()
      .int()
      .min(1950, "Año no válido")
      .max(currentYear + 1, "Año no válido"),
    km: z.number().int().min(0).max(2_000_000),
    fuel: z.enum(FUELS),
    transmission: z.enum(TRANSMISSIONS),
    powerCv: optInt(1, 2000),
    displacementCc: optInt(1, 10000),
    envLabel: z.enum(ENV_LABELS).nullable().default(null),
    doors: optInt(1, 9),
    seats: optInt(1, 9),
    color: optText(40),
    drivetrain: z.enum(DRIVETRAINS).nullable().default(null),
    /** Consumo homologado tal y como figura en la documentación, p. ej. "5,4 l/100 km (WLTP)". */
    consumption: optText(60),
    equipment: z.array(z.string().trim().min(1).max(120)).max(150).default([]),
    history: optText(2000),
    description: optText(5000),
    images: z.array(mediaSchema).max(40).default([]),
    video: videoSchema.nullable().default(null),
    /** Fecha de publicación (ISO). Se fija automáticamente al publicar si está vacía. */
    publishedAt: z.string().datetime().nullable().default(null),
  })
  .superRefine((v, ctx) => {
    if (
      v.previousPrice != null &&
      (v.price == null || v.previousPrice <= v.price)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["previousPrice"],
        message: "El precio anterior debe ser mayor que el precio actual",
      });
    }
    if (v.visibility === "publicado" && v.images.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["images"],
        message: "Añade al menos una foto antes de publicar",
      });
    }
    if (v.category === "km0" && v.km > 1000) {
      ctx.addIssue({
        code: "custom",
        path: ["km"],
        message:
          "Un Km 0 no debería superar 1.000 km. Revisa los kilómetros o la categoría.",
      });
    }
  });

export type VehicleInput = z.infer<typeof vehicleInputSchema>;

export type Vehicle = VehicleInput & {
  id: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  /** Solo en modo demostración: vehículo de EJEMPLO, no está a la venta. */
  demo?: boolean;
};

export function vehicleName(v: Pick<Vehicle, "make" | "model">): string {
  return `${v.make} ${v.model}`;
}

export function vehicleFullName(
  v: Pick<Vehicle, "make" | "model" | "version">,
): string {
  return [v.make, v.model, v.version].filter(Boolean).join(" ");
}

/** ¿Es visible para el público? (los borradores y archivados no existen fuera del panel) */
export function isPublic(v: Pick<Vehicle, "visibility">): boolean {
  return v.visibility === "publicado";
}

/** ¿Se debe ofrecer como stock real? (para recomendaciones, sitemap e indexación) */
export function isInStock(v: Pick<Vehicle, "visibility" | "status">): boolean {
  return isPublic(v) && (v.status === "disponible" || v.status === "reservado");
}
