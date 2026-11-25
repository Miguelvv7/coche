import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { directionsUrl, fullAddressLine, site } from "@/config/site";
import { getPublicVehicles } from "@/lib/data";
import { isInStock, type Category } from "@/lib/vehicles/types";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";
import { ArrowUpRight, Phone, Pin, WhatsApp } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { MapEmbed } from "./map-embed";

/* ───────────── C · Categorías ───────────── */

const categories: {
  key: Category | "carta";
  title: string;
  text: string;
  href: string;
}[] = [
  {
    key: "seminuevo",
    title: "Seminuevos",
    text: "Vehículos recientes, con pocos kilómetros y listos para entregar.",
    href: "/vehiculos?categoria=seminuevo",
  },
  {
    key: "ocasion",
    title: "Ocasión",
    text: "Coches de segunda mano para cada presupuesto y necesidad.",
    href: "/vehiculos?categoria=ocasion",
  },
  {
    key: "km0",
    title: "Km 0",
    text: "Prácticamente nuevos, matriculados y sin apenas uso.",
    href: "/vehiculos?categoria=km0",
  },
  {
    key: "carta",
    title: "A la carta",
    text: "¿Tienes un coche en mente? Cuéntanos qué buscas.",
    href: "/a-la-carta",
  },
];

export async function Categories() {
  const vehicles = (await getPublicVehicles()).filter(isInStock);
  const count = (k: Category) =>
    vehicles.filter((v) => v.category === k).length;
  return (
    <section
      aria-labelledby="categorias"
      className="cv-auto border-y border-white/10 bg-graphite"
    >
      <div className="container-x py-24 sm:py-32">
        <SectionHeading
          eyebrow="Categorías"
          title={<span id="categorias">¿Qué tipo de coche buscas?</span>}
        />
        <ul className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => {
            const n = c.key === "carta" ? null : count(c.key);
            return (
              <Reveal
                as="li"
                key={c.key}
                delay={i * 70}
                className="overflow-hidden rounded-xl border border-white/10"
              >
                <Link
                  href={c.href}
                  className="group relative flex h-full min-h-56 flex-col justify-between overflow-hidden p-6 transition-colors duration-500 hover:bg-ink sm:min-h-64 sm:p-8"
                >
                  <span className="flex items-center justify-between font-medium text-xs text-metal">
                    <span />
                    {n ? (
                      <span>
                        {n} {n === 1 ? "unidad" : "unidades"}
                      </span>
                    ) : null}
                  </span>
                  <span>
                    <span className="display block text-[1.75rem] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1">
                      {c.title}
                    </span>
                    <span className="mt-3 block max-w-[24ch] text-sm text-metal">
                      {c.text}
                    </span>
                    <span className="mt-6 inline-flex items-center gap-2 font-medium text-[0.8125rem] text-paper/70 group-hover:text-red">
                      {c.key === "carta"
                        ? "Solicitar búsqueda"
                        : "Ver vehículos"}{" "}
                      <ArrowUpRight />
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-red transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
                  />
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────────── D+E · Experiencia JCL y Centro de lavado ───────────── */

function Panel({
  eyebrow,
  title,
  photo,
  photoAlt,
  children,
  actions,
}: {
  eyebrow: string;
  title: string;
  photo: string | null;
  photoAlt: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <Reveal className="group relative isolate flex min-h-[20rem] flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-graphite p-6 sm:min-h-[22rem] sm:p-10">
      {photo ? (
        <>
          <Image
            src={photo}
            alt={photoAlt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="-z-10 object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
        </>
      ) : null}
      <p className="eyebrow relative flex items-center gap-2.5">
        <span aria-hidden="true" className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
        {eyebrow}
      </p>
      <h2 className="display relative mt-4 text-[clamp(1.75rem,3vw,2.4rem)]">
        {title}
      </h2>
      <div className="relative mt-5 max-w-md leading-relaxed text-metal">
        {children}
      </div>
      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row">
        {actions}
      </div>
    </Reveal>
  );
}

export function AboutAndWash() {
  return (
    <section
      aria-label="JCL Automoción"
      className="cv-auto container-x py-20 sm:py-28"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel
          eyebrow="Sobre nosotros"
          title="Concesionario en Peñaflor"
          photo={site.media.showroomPhoto}
          photoAlt="Exposición de JCL Automoción en Peñaflor"
          actions={
            <ButtonLink href="/sobre-nosotros" variant="ghost">
              Conócenos
            </ButtonLink>
          }
        >
          <p>
            Más de 20 años dedicados a la compraventa de coches. Precios claros,
            historial de cada vehículo y trato personal: en nuestra nave del
            Polígono El Majuelo puedes ver los coches en persona y resolver
            todas tus dudas.
          </p>
        </Panel>
        <Panel
          eyebrow="Servicios"
          title="Centro de lavado"
          photo={site.media.washPhoto}
          photoAlt="Centro de lavado de JCL Automoción"
          actions={
            <>
              <ButtonLink href={whatsappUrl(whatsappMessages.lavado)} external>
                Consultar lavado
              </ButtonLink>
              <ButtonLink href="/centro-de-lavado" variant="ghost">
                Más información
              </ButtonLink>
            </>
          }
        >
          <p>
            En nuestras mismas instalaciones contamos con centro de lavado.
            Consúltanos servicios, precios y disponibilidad.
          </p>
        </Panel>
      </div>
    </section>
  );
}

/* ───────────── F · A la carta ───────────── */

export function ALaCarta() {
  return (
    <section
      aria-labelledby="carta"
      className="cv-auto relative overflow-hidden"
    >
      <div className="container-x py-16 sm:py-20">
       <div className="relative isolate overflow-hidden rounded-2xl border border-white/10 bg-graphite p-7 sm:p-12 lg:p-14">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 bg-gradient-to-b from-red-hi to-red sm:block [clip-path:polygon(38%_0,58%_0,30%_100%,10%_100%)] opacity-90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 bg-red/35 sm:block [clip-path:polygon(62%_0,66%_0,38%_100%,34%_100%)]"
        />
        <p className="eyebrow flex items-center gap-2.5">
          <span aria-hidden="true" className="inline-flex gap-[3px]">
            <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
            <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
          </span>
          Vehículos a la carta
        </p>
        <h2
          id="carta"
          className="display mt-5 max-w-3xl text-[clamp(2.1rem,5.5vw,3.6rem)]"
        >
          ¿No encuentras el coche{" "}
          <span className="text-red-hi">que buscas?</span>
        </h2>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
          <p className="max-w-xl text-lg text-metal lg:col-span-6">
            Cuéntanos qué vehículo tienes en mente y te informamos sobre nuestro
            servicio de búsqueda a la carta.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
            <ButtonLink
              href={whatsappUrl(whatsappMessages.aLaCarta)}
              external
              icon={<WhatsApp className="size-4" />}
            >
              Cuéntanos qué buscas
            </ButtonLink>
          </div>
        </div>
       </div>
      </div>
    </section>
  );
}

/* ───────────── G · Visítanos ───────────── */

export function Visit() {
  return (
    <section
      aria-labelledby="visitanos"
      className="cv-auto border-t border-white/10 bg-graphite"
    >
      <div className="container-x grid gap-12 py-24 sm:py-32 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="Dónde estamos"
            size="md"
            title={<span id="visitanos">Visítanos en Peñaflor</span>}
          />
          <dl className="mt-10 space-y-6">
            <div>
              <dt className="text-sm text-metal">Dirección</dt>
              <dd className="mt-2 flex items-start gap-3 text-lg">
                <Pin className="mt-1 size-5 shrink-0 text-red" />
                <address className="not-italic">{fullAddressLine()}</address>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-metal">Teléfono y WhatsApp</dt>
              <dd className="mt-2 flex items-center gap-3 text-lg">
                <Phone className="size-5 text-red" />
                <a
                  href={telUrl}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                >
                  {site.phone.display}
                </a>
              </dd>
            </div>
            {site.email && (
              <div>
                <dt className="text-sm text-metal">Email</dt>
                <dd className="mt-2 text-lg">
                  <a
                    href={`mailto:${site.email}`}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {site.email}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-metal">Horario</dt>
              <dd className="mt-2 text-lg">
                {site.openingHours ? (
                  <ul>
                    {site.openingHours.map((h) => (
                      <li key={h.days}>
                        <span className="text-metal">{h.days}:</span> {h.hours}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-metal">
                    Consúltanos el horario por teléfono o WhatsApp antes de tu
                    visita.
                  </span>
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={directionsUrl} external>
              Cómo llegar
            </ButtonLink>
            <ButtonLink
              href={whatsappUrl(whatsappMessages.general)}
              external
              variant="ghost"
            >
              WhatsApp
            </ButtonLink>
          </div>
        </div>
        <div className="lg:col-span-7">
          <MapEmbed />
        </div>
      </div>
    </section>
  );
}

/* ───────────── H · Contacto final ───────────── */

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-final"
      className="cv-auto relative isolate overflow-hidden border-t border-white/10"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -z-10 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red/15 blur-[120px]"
      />
      <div className="container-x py-28 text-center sm:py-36">
        <p className="eyebrow inline-flex items-center gap-2.5">
          <span aria-hidden="true" className="inline-flex gap-[3px]">
            <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
            <span className="h-3 w-[4px] -skew-x-[20deg] bg-red" />
          </span>
          JCL Automoción
        </p>
        <h2
          id="cta-final"
          className="display mx-auto mt-6 max-w-5xl text-[clamp(2.1rem,5vw,3.4rem)]"
        >
          ¿Te ayudamos a encontrar <span className="text-red-hi">tu coche?</span>
        </h2>
        <div className="mt-12 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink
            href={whatsappUrl(whatsappMessages.general)}
            external
            icon={<WhatsApp className="size-4" />}
          >
            Escríbenos
          </ButtonLink>
          <ButtonLink
            href={telUrl}
            variant="light"
            icon={<Phone className="size-4" />}
          >
            {site.phone.display}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
