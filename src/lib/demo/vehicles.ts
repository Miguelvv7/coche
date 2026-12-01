import type { Vehicle } from "@/lib/vehicles/types";

/**
 * MODO DEMOSTRACIÓN — vehículos de EJEMPLO para enseñar la web antes de tener stock real.
 *
 *  - Por defecto se muestran el RS 6 y el M4; con DEMO_VEHICLES=0 desaparecen todos.
 *  - Cada tarjeta y ficha lleva la etiqueta «Ejemplo» y un aviso de que no está a la venta.
 *  - No entran en el sitemap ni en los datos estructurados, y con el modo activo toda la web es noindex.
 *  - Desactivar (DEMO_VEHICLES=0) en cuanto la web tenga stock real.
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
    /** Fotos adicionales de la galería: [nombre, ancho, alto, texto alternativo]. */
    extra?: [string, number, number, string][];
  },
): Vehicle {
  const { photo, w, h, days, extra = [], ...v } = data;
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
      ...extra.map(([p, ew, eh, alt], i) => ({
        id: `${id}-${i + 2}`,
        url: `/demo/${p}.webp`,
        path: `demo/${p}.webp`,
        width: ew,
        height: eh,
        alt,
      })),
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
    version: "Coupé Competition DKG",
    reference: "EJ-04",
    category: "ocasion",
    status: "disponible",
    featured: true,
    price: 52900,
    previousPrice: 55900,
    year: 2016,
    km: 61400,
    fuel: "gasolina",
    transmission: "automatico",
    powerCv: 450,
    displacementCc: 2979,
    envLabel: "C",
    doors: 2,
    seats: 4,
    color: "Gris mineral",
    drivetrain: "trasera",
    consumption: "8,3 l/100 km (ciclo mixto)",
    equipment: [
      "Paquete Competition",
      "Frenos M carbocerámicos",
      "Cambio M DKG de 7 velocidades",
      "Diferencial M activo",
      "Suspensión adaptativa M",
      "Escape deportivo M",
      "Techo de fibra de carbono",
      "Asientos M Sport en cuero",
      "Head-Up Display",
      "Navegador Professional",
      "Sonido Harman Kardon",
      "Faros LED adaptativos",
      "Cámara de visión trasera",
      "Llantas BBS forjadas",
    ],
    description:
      "BMW M4 Competition con el seis cilindros biturbo de 450 CV, cambio DKG de doble embrague y propulsión trasera. Una unidad muy bien equipada: frenos carbocerámicos, suspensión adaptativa, escape M y techo de fibra de carbono.\n\nPintura gris mineral en muy buen estado, llantas BBS forjadas en negro e interior en cuero sin desgastes. Un deportivo de verdad que también sirve para el día a día, con cuatro plazas y un maletero aprovechable.",
    photo: "m4",
    w: 1800,
    h: 2250,
    days: 3,
    extra: [
      ["m4-lateral", 1800, 1000, "BMW M4 Competition gris visto de tres cuartos"],
      ["m4-frontal", 1200, 800, "Frontal del BMW M4 con faros LED y parrilla M"],
      ["m4-llanta", 1200, 1600, "Llanta BBS negra y pinza de freno carbocerámico amarilla"],
    ],
  }),
  demo(5, {
    make: "Audi",
    model: "RS 6 Avant",
    version: "4.0 TFSI quattro performance Tiptronic",
    reference: "EJ-05",
    category: "ocasion",
    status: "disponible",
    featured: true,
    price: 74900,
    previousPrice: null,
    year: 2017,
    km: 68200,
    fuel: "gasolina",
    transmission: "automatico",
    powerCv: 605,
    displacementCc: 3993,
    envLabel: "C",
    doors: 5,
    seats: 5,
    color: "Negro Mythos",
    drivetrain: "total",
    consumption: "9,6 l/100 km (ciclo mixto)",
    equipment: [
      "Tracción quattro con diferencial deportivo",
      "Suspensión neumática adaptativa",
      "Escape deportivo RS",
      "Paquete óptico negro",
      "Faros Matrix LED",
      "Techo panorámico",
      "Asientos deportivos RS en cuero con nido de abeja",
      "Sonido Bang & Olufsen",
      "MMI Navegador plus",
      "Head-Up Display",
      "Control de crucero adaptativo",
      "Cámaras 360°",
      "Portón trasero eléctrico",
      'Llantas de 21"',
    ],
    description:
      "Audi RS 6 Avant performance: V8 biturbo de 605 CV, tracción quattro y la practicidad de un familiar de verdad. De 0 a 100 km/h en 3,7 segundos con espacio para cinco y un maletero enorme.\n\nAcabado en negro Mythos con paquete óptico negro, suspensión neumática, faros Matrix LED, techo panorámico y sonido Bang & Olufsen. Uno de los familiares más buscados, en un estado a la altura.",
    photo: "rs6",
    w: 1800,
    h: 2696,
    days: 1,
    extra: [
      ["rs6-panoramica", 1800, 1100, "Audi RS 6 Avant negro de frente al atardecer"],
      ["rs6-parrilla", 1200, 792, "Parrilla del Audi RS 6 con el logotipo RS 6 y faros LED"],
    ],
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
 * Sin DEMO_VEHICLES → se muestran el Audi RS 6 y el BMW M4 de ejemplo (versión de presentación).
 * DEMO_VEHICLES=0 → ningún ejemplo (usar cuando se publique el stock real).
 * DEMO_VEHICLES=1 → todos los ejemplos.
 * DEMO_VEHICLES=rs6,m4 → solo esos (nombre de la foto en /public/demo).
 */
const DEFAULT_DEMO = "rs6,m4";
const demoSetting = () =>
  (process.env.DEMO_VEHICLES ?? DEFAULT_DEMO).trim();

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
