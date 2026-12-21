import { site } from "@/config/site";
import {
  categoryLabel,
  fuelLabel,
  isInStock,
  transmissionLabel,
  vehicleFullName,
  type Vehicle,
} from "@/lib/vehicles/types";

const abs = (u: string) => (u.startsWith("http") ? u : `${site.url}${u}`);

/** AutoDealer (subtipo de LocalBusiness). Solo datos verificados: lo que es null no se incluye. */
export function dealerJsonLd() {
  const a = site.address;
  return {
    "@context": "https://schema.org",
    "@type": "AutoDealer",
    "@id": `${site.url}/#dealer`,
    name: site.name,
    ...(site.legalName ? { legalName: site.legalName } : {}),
    description: site.description,
    url: site.url,
    logo: abs(site.logo.src),
    image: abs(site.media.showroomPhoto ?? site.logo.src),
    telephone: site.phone.e164,
    ...(site.email ? { email: site.email } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: a.street ?? a.area,
      addressLocality: a.locality,
      addressRegion: a.region,
      ...(a.postalCode ? { postalCode: a.postalCode } : {}),
      addressCountry: a.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: site.geo.lat,
      longitude: site.geo.lng,
    },
    hasMap: site.mapsUrl,
    areaServed: site.areaServed.map((name) => ({ "@type": "Place", name })),
    sameAs: [site.social.instagram],
    ...(site.openingHoursSpec
      ? {
          openingHoursSpecification: site.openingHoursSpec.map((o) => ({
            "@type": "OpeningHoursSpecification",
            ...o,
          })),
        }
      : {}),
    makesOffer: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Venta de vehículos seminuevos",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Venta de vehículos de ocasión",
        },
      },
      {
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: "Venta de vehículos Km 0" },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Búsqueda de vehículos a la carta",
        },
      },
    ],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: site.url,
    inLanguage: "es-ES",
    publisher: { "@id": `${site.url}/#dealer` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

/** Lista de coches de una página de catálogo (solo stock real). */
export function itemListJsonLd(vehicles: Vehicle[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: vehicles.length,
    itemListElement: vehicles.slice(0, 50).map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${site.url}/vehiculos/${v.slug}`,
      name: `${vehicleFullName(v)} ${v.year}`,
    })),
  };
}

const fuelSchema: Record<Vehicle["fuel"], string> = {
  gasolina: "Gasoline",
  diesel: "Diesel",
  hibrido: "Hybrid",
  hibrido_enchufable: "PlugInHybrid",
  electrico: "Electric",
  glp: "LPG",
  gnc: "CNG",
};

/**
 * Car + Offer. La Offer solo se incluye con precio real; la disponibilidad
 * refleja el estado real del vehículo. Nunca se añaden reseñas ni valoraciones.
 */
export function carJsonLd(v: Vehicle) {
  const url = `${site.url}/vehiculos/${v.slug}`;
  const availability =
    v.status === "disponible"
      ? "https://schema.org/InStock"
      : v.status === "reservado"
        ? "https://schema.org/LimitedAvailability"
        : v.status === "vendido"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/PreOrder";
  return {
    "@context": "https://schema.org",
    "@type": ["Car", "Product"],
    "@id": `${url}#vehicle`,
    name: vehicleFullName(v),
    url,
    brand: { "@type": "Brand", name: v.make },
    model: v.model,
    ...(v.version ? { vehicleConfiguration: v.version } : {}),
    vehicleModelDate: String(v.year),
    mileageFromOdometer: {
      "@type": "QuantitativeValue",
      value: v.km,
      unitCode: "KMT",
    },
    fuelType: fuelSchema[v.fuel],
    vehicleTransmission: transmissionLabel[v.transmission],
    itemCondition:
      v.category === "km0"
        ? "https://schema.org/NewCondition"
        : "https://schema.org/UsedCondition",
    ...(v.color ? { color: v.color } : {}),
    ...(v.doors ? { numberOfDoors: v.doors } : {}),
    ...(v.seats ? { seatingCapacity: v.seats } : {}),
    ...(v.powerCv
      ? {
          vehicleEngine: {
            "@type": "EngineSpecification",
            enginePower: {
              "@type": "QuantitativeValue",
              value: v.powerCv,
              unitText: "CV",
            },
          },
        }
      : {}),
    ...(v.reference ? { sku: v.reference } : {}),
    image: v.images.map((i) => abs(i.url)),
    description:
      v.description ??
      `${vehicleFullName(v)} ${v.year}, ${v.km} km, ${fuelLabel[v.fuel]}, ${categoryLabel[v.category]}.`,
    ...(v.price != null && (isInStock(v) || v.status === "vendido")
      ? {
          offers: {
            "@type": "Offer",
            url,
            price: v.price,
            priceCurrency: "EUR",
            availability,
            itemCondition:
              v.category === "km0"
                ? "https://schema.org/NewCondition"
                : "https://schema.org/UsedCondition",
            seller: { "@id": `${site.url}/#dealer` },
          },
        }
      : {}),
  };
}
