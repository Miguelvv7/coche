/**
 * Datos del negocio — FUENTE ÚNICA DE VERDAD.
 *
 * Todo lo que aparece aquí se muestra en la web y en los datos estructurados (JSON-LD).
 * Regla: si un dato no está verificado, se deja en `null` y la web no lo muestra.
 *
 * Verificado (24/11/2026) a partir del perfil público de Instagram @jcl_automocion
 * y de la ficha de Google Maps facilitada por el cliente:
 *  - Nombre, actividades, teléfono/WhatsApp, zona (Pol. Ind. El Majuelo, Peñaflor).
 *  - Coordenadas del pin de Google Maps (37.7098074, -5.3662331).
 *
 * Verificado además en su web jclautomocion.com: Nave 26, CP 41470, email, «más de 20 años»,
 * garantía mecánica; y en la foto de su fachada: «Autos ocasión · Km 0 · Importación · Seminuevos».
 *
 * PENDIENTE DE CONFIRMAR CON JCL (no se muestra hasta rellenarlo):
 *  - Horario de apertura.
 *  - Razón social, CIF y domicilio social (obligatorios en el Aviso legal).
 */
export const site = {
  name: "JCL Automoción",
  legalName: null as string | null, // p. ej. "JCL Automoción S.L." — PENDIENTE
  taxId: null as string | null, // CIF — PENDIENTE
  tagline: "Tu próximo coche empieza aquí.",
  description:
    "Concesionario de coches en Peñaflor (Sevilla) con más de 20 años de experiencia: vehículos seminuevos, de ocasión, Km 0 e importación y búsqueda a la carta.",
  /** Dominio público. En Vercel, si falta la variable, se usa el dominio de producción del proyecto. */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000")
  ).replace(/\/$/, ""),
  locale: "es_ES",

  phone: {
    display: "641 733 858",
    e164: "+34641733858",
  },
  /** Número de WhatsApp en formato internacional sin "+" (usado por wa.me). */
  whatsappNumber: "34641733858",
  email: "automocionjcl@gmail.com" as string | null,

  address: {
    /** Nave dentro del polígono (fuente: jclautomocion.com). */
    street: "Nave 26" as string | null,
    area: "Polígono Industrial El Majuelo",
    locality: "Peñaflor",
    region: "Sevilla",
    postalCode: "41470" as string | null,
    country: "ES",
  },
  geo: { lat: 37.7098074, lng: -5.3662331 },
  mapsUrl: "https://maps.app.goo.gl/s84hxZ2r8HXoc6Wt9",

  /**
   * Horario — PENDIENTE. Formato: [{ days: "Lunes a viernes", hours: "9:00–14:00 · 17:00–20:00" }]
   * Para el JSON-LD rellena también `openingHoursSpec` (Schema.org OpeningHoursSpecification).
   */
  openingHours: null as { days: string; hours: string }[] | null,
  openingHoursSpec: null as
    { dayOfWeek: string[]; opens: string; closes: string }[] | null,

  social: {
    instagram: "https://www.instagram.com/jcl_automocion/",
  },

  /** Actividades confirmadas en el perfil público del negocio. */
  services: {
    seminuevos: true,
    ocasion: true,
    km0: true,
    aLaCarta: true,
    importacion: true, // figura en el rótulo de la fachada
  },

  /**
   * Servicios OPCIONALES — componentes preparados pero ocultos.
   * Activar SOLO cuando JCL lo confirme por escrito.
   */
  optionalServices: {
    financiacion: false,
    tasacion: false,
    vehiculoComoPartePago: false,
    pruebaConduccion: false,
  },

  /** Zona de influencia (para textos y `areaServed`). Revisar con JCL. */
  areaServed: ["Peñaflor", "Lora del Río", "Palma del Río", "Écija", "Sevilla"],

  /**
   * Material audiovisual. Coloca los archivos en /public/media y rellena las rutas.
   * Sin vídeo/foto real, el hero usa una composición tipográfica (nunca stock ajeno).
   */
  media: {
    heroVideo: null as string | null, // p. ej. "/media/hero.mp4"
    /**
     * FOTO DEL HERO (vertical funciona mejor). Ahora: foto de ejemplo (Unsplash) del Audi RS 6 de la demo,
     * con la matrícula difuminada. SUSTITUIR por una foto propia del concesionario. Si un vehículo publicado
     * usa esta misma foto como portada, el hero muestra su ficha resumida.
     */
    heroPoster: "/demo/rs6.webp" as string | null,
    /** Proporción (ancho/alto) de la foto del hero. */
    heroRatio: 1800 / 2696,
    /**
     * Centro de cada faro en la foto del hero, en % (x, y). Activa el efecto de encendido.
     * Con una foto nueva hay que volver a medirlos; `null` desactiva el efecto.
     */
    heroLights: [
      [24, 53.2],
      [76, 53.2],
    ] as [number, number][] | null,
    /** Fachada real del concesionario (fuente: jclautomocion.com; 739 px, pedir original en alta). */
    showroomPhoto: "/brand/fachada-jcl.webp" as string | null,
  },

  /**
   * Logo. Actualmente es un recorte de baja resolución del avatar de Instagram.
   * SUSTITUIR por el archivo original (SVG o PNG transparente) en cuanto JCL lo facilite.
   */
  /** Logo horizontal (fuente: jclautomocion.com, fondo blanco eliminado). Ideal: SVG original. */
  logo: {
    src: "/brand/jcl-logo.png",
    width: 1074,
    height: 445,
    isPlaceholder: false,
  },
  /** Versión circular (avatar de Instagram) para favicon e icono de la app. */
  logoMark: {
    src: "/brand/jcl-logo-from-instagram.png",
    width: 204,
    height: 204,
  },
  /** Datos publicados por el propio negocio en jclautomocion.com (sobre nosotros). */
  facts: {
    experience: "Más de 20 años de experiencia",
    warranty: "Garantía mecánica y revisión antes de la entrega",
  },
} as const;

export function fullAddressLine(): string {
  const a = site.address;
  return [
    a.area,
    a.street,
    [a.postalCode, a.locality].filter(Boolean).join(" "),
    `(${a.region})`,
  ]
    .filter(Boolean)
    .join(", ")
    .replace(", (", " (");
}

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.geo.lat},${site.geo.lng}`;
