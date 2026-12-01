import type { Vehicle } from "@/lib/vehicles/types";

/**
 * MODO DEMOSTRACIÓN — vehículos de EJEMPLO para enseñar la web antes de tener stock real.
 *
 *  - Solo se muestran si DEMO_VEHICLES=1 (apagado por defecto).
 *  - Cada tarjeta y ficha lleva la etiqueta «Ejemplo» y un aviso de que no está a la venta.
 *  - No entran en el sitemap ni en los datos estructurados, y con el modo activo toda la web es noindex.
 *  - NUNCA activar en la web pública de JCL.
 *
 * Créditos de las fotos (licencias libres):
 *  - Nissan Qashqai: Wikimedia Commons, «Nissan Qashqai, 2021, in Nissan Global HQ Gallery», CC0.
 *  - Audi Q5 Sportback: Wikimedia Commons, «2023 Audi Q5 quattro front», CC BY-SA 4.0.
 *  - Ford Mustang, Porsche Panamera, BMW M4, Audi RS 6: Unsplash (Licencia Unsplash).
 */
const now = "2026-11-20T10:00:00.000Z";

function demo(
  n: number,
  data: Omit<
    Vehicle,
    | "id"
    | "slug"
    | "createdAt"
    | "updatedAt"
    | "visibility"
    | "demo"
    | "publishedAt"
    | "images"
    | "video"
    | "history"
  > & {
    photo: string;
    w: number;
    h: number;
    days: number;
  },
): Vehicle {
  const { photo, w, h, days, ...v } = data;
  const id = `de00${String(n).padStart(2, "0")}aa-0000-4000-8000-0000000000${String(n).padStart(2, "0")}`;
  const slugBase = [v.make, v.model, v.version]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const published = new Date(Date.parse(now) - days * 86_400_000).toISOString();
  return {
    ...v,
    id,
    slug: `${slugBase}-${id.replace(/-/g, "").slice(0, 6)}`,
    visibility: "publicado",
    images: [
      {
        id: `${id}-1`,
        url: `/demo/${photo}.webp`,
        path: `demo/${photo}.webp`,
        width: w,
        height: h,
        alt: "",
      },
    ],
    video: null,
    history: null,
    publishedAt: published,
    createdAt: published,
    updatedAt: published,
    demo: true,
  };
}

export const demoVehicles: Vehicle[] = [
  demo(1, {
    make: "Nissan",
    model: "Qashqai",
    version: "1.3 DIG-T mHEV N-Connecta",
    reference: "EJ-01",
    category: "seminuevo",
    status: "disponible",
    featured: true,
    price: 23900,
    previousPrice: 24900,
    year: 2022,
    km: 28500,
    fuel: "hibrido",
    transmission: "manual",
    powerCv: 140,
    displacementCc: 1332,
    envLabel: "ECO",
    doors: 5,
    seats: 5,
    color: "Gris",
    drivetrain: "delantera",
    consumption: null,
    equipment: [
      "Navegador",
      "Cámara 360°",
      "Control de crucero adaptativo",
      "Apple CarPlay / Android Auto",
      "Faros LED",
    ],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "qashqai",
    w: 1800,
    h: 1080,
    days: 1,
  }),
  demo(2, {
    make: "Audi",
    model: "Q5 Sportback",
    version: "40 TDI quattro S tronic Advanced",
    reference: "EJ-02",
    category: "seminuevo",
    status: "disponible",
    featured: true,
    price: 44900,
    previousPrice: null,
    year: 2023,
    km: 19800,
    fuel: "diesel",
    transmission: "automatico",
    powerCv: 204,
    displacementCc: 1968,
    envLabel: "ECO",
    doors: 5,
    seats: 5,
    color: "Blanco",
    drivetrain: "total",
    consumption: null,
    equipment: [
      "Virtual Cockpit",
      "Asientos calefactados",
      "Portón eléctrico",
      "Sensores de aparcamiento",
      "Faros Matrix LED",
    ],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "q5",
    w: 1800,
    h: 942,
    days: 2,
  }),
  demo(3, {
    make: "Ford",
    model: "Mustang",
    version: "5.0 Ti-VCT V8 GT",
    reference: "EJ-03",
    category: "ocasion",
    status: "reservado",
    featured: true,
    price: 42500,
    previousPrice: null,
    year: 2019,
    km: 41200,
    fuel: "gasolina",
    transmission: "manual",
    powerCv: 450,
    displacementCc: 5038,
    envLabel: "C",
    doors: 2,
    seats: 4,
    color: "Negro",
    drivetrain: "trasera",
    consumption: null,
    equipment: [
      "Escape activo",
      "Asientos de cuero",
      "SYNC 3",
      "Modos de conducción",
    ],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "mustang",
    w: 1800,
    h: 1200,
    days: 4,
  }),
  demo(4, {
    make: "BMW",
    model: "M4",
    version: "Coupé Competition",
    reference: "EJ-04",
    category: "ocasion",
    status: "disponible",
    featured: false,
    price: 58900,
    previousPrice: 61900,
    year: 2018,
    km: 52300,
    fuel: "gasolina",
    transmission: "automatico",
    powerCv: 450,
    displacementCc: 2979,
    envLabel: "C",
    doors: 2,
    seats: 4,
    color: "Gris",
    drivetrain: "trasera",
    consumption: null,
    equipment: [
      "Head-Up Display",
      "Harman Kardon",
      "Asientos M",
      'Llantas 19"',
    ],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "m4",
    w: 1800,
    h: 2250,
    days: 6,
  }),
  demo(5, {
    make: "Audi",
    model: "RS 6 Avant",
    version: "4.0 TFSI quattro Tiptronic",
    reference: "EJ-05",
    category: "ocasion",
    status: "disponible",
    featured: true,
    price: 79900,
    previousPrice: null,
    year: 2018,
    km: 68000,
    fuel: "gasolina",
    transmission: "automatico",
    powerCv: 605,
    displacementCc: 3993,
    envLabel: "C",
    doors: 5,
    seats: 5,
    color: "Negro",
    drivetrain: "total",
    consumption: null,
    equipment: [
      "Suspensión neumática",
      "Techo panorámico",
      "Bang & Olufsen",
      "Paquete dinámico",
    ],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "rs6",
    w: 1800,
    h: 2696,
    days: 9,
  }),
  demo(6, {
    make: "Porsche",
    model: "Panamera",
    version: "4 E-Hybrid",
    reference: "EJ-06",
    category: "ocasion",
    status: "vendido",
    featured: false,
    price: 72900,
    previousPrice: null,
    year: 2019,
    km: 47500,
    fuel: "hibrido_enchufable",
    transmission: "automatico",
    powerCv: 462,
    displacementCc: 2894,
    envLabel: "0",
    doors: 5,
    seats: 4,
    color: "Negro",
    drivetrain: "total",
    consumption: null,
    equipment: ["Sport Chrono", "PASM", "BOSE Surround", "Asientos ventilados"],
    description:
      "Vehículo de ejemplo para mostrar cómo se presenta una ficha en la web.",
    photo: "panamera",
    w: 1800,
    h: 1201,
    days: 12,
  }),
];

/**
 * DEMO_VEHICLES=1 → todos los ejemplos.
 * DEMO_VEHICLES=rs6,m4 → solo esos (nombre de la foto en /public/demo).
 */
const demoSetting = () => (process.env.DEMO_VEHICLES ?? "").trim();

export function demoEnabled(): boolean {
  const v = demoSetting();
  return v !== "" && v !== "0";
}

export function activeDemoVehicles(): Vehicle[] {
  const v = demoSetting();
  if (!demoEnabled()) return [];
  if (v === "1") return demoVehicles;
  const keys = v.split(",").map((k) => k.trim().toLowerCase());
  return demoVehicles.filter((d) =>
    keys.includes(d.images[0]?.path.replace(/^demo\/|\.webp$/g, "") ?? ""),
  );
}
