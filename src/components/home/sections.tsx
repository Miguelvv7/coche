import Image from "next/image";
import { directionsUrl, fullAddressLine, site } from "@/config/site";
import { telUrl, whatsappMessages, whatsappUrl } from "@/lib/whatsapp";
import { ButtonLink } from "@/components/ui/button";
import { Phone, Pin, WhatsApp } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { VisitPlanner } from "@/components/vehicles/visit-planner";
import { MapEmbed } from "./map-embed";

/* ───────────── Sobre nosotros ───────────── */

export function About() {
  const photo = site.media.showroomPhoto;
  return (
    <section
      aria-labelledby="nosotros"
      className="cv-auto container-x grid items-center gap-8 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16"
    >
      {photo && (
        <Reveal className="relative -mx-4 aspect-[739/357] overflow-hidden bg-graphite sm:mx-0 sm:rounded-xl">
          <Image
            src={photo}
            alt="Fachada de JCL Automoción en el Polígono Industrial El Majuelo de Peñaflor"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </Reveal>
      )}
      <div>
        <h2
          id="nosotros"
          className="display text-[clamp(3.3rem,7vw,5.6rem)]"
        >
          Más de 20 años <span className="text-red-hi">vendiendo coches</span>
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-metal">
          Precios claros, el historial de cada coche a tu disposición y trato
          personal. En nuestra nave del Polígono El Majuelo puedes verlos,
          abrirlos y preguntar lo que haga falta.
        </p>
        <div className="mt-7">
          <ButtonLink href="/sobre-nosotros" variant="ghost">
            Quiénes somos
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/* ───────────── A la carta ───────────── */

export function ALaCarta() {
  return (
    <section
      aria-labelledby="carta"
      className="cv-auto relative isolate overflow-hidden bg-red text-white"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/15 [clip-path:polygon(72%_0,84%_0,54%_100%,42%_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-black/15 [clip-path:polygon(88%_0,100%_0,70%_100%,58%_100%)]"
      />
      <div className="container-x py-16 sm:py-24">
        <h2
          id="carta"
          className="display max-w-5xl text-[clamp(4rem,11vw,8.5rem)] !leading-[0.84]"
        >
          ¿No está el tuyo? Lo buscamos.
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/90">
          Dinos qué coche quieres y cuánto te quieres gastar. Nosotros te
          explicamos cómo te lo buscamos.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink
            href={whatsappUrl(whatsappMessages.aLaCarta)}
            external
            variant="light"
            className="min-h-14"
            icon={<WhatsApp className="size-5" />}
          >
            Decirlo por WhatsApp
          </ButtonLink>
          <ButtonLink
            href="/a-la-carta"
            className="min-h-14 !bg-black/25 !shadow-none hover:!bg-black/40"
          >
            Cómo funciona
          </ButtonLink>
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
      <div className="container-x grid gap-12 py-16 sm:py-24 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <SectionHeading
            eyebrow="Dónde estamos"
            size="md"
            title={<span id="visitanos">Visítanos en Peñaflor</span>}
          />
          <dl className="mt-10 space-y-6">
            <div>
              <dt className="text-base text-metal">Dirección</dt>
              <dd className="mt-2 flex items-start gap-3 text-lg">
                <Pin className="mt-1 size-5 shrink-0 text-red" />
                <address className="not-italic">{fullAddressLine()}</address>
              </dd>
            </div>
            <div>
              <dt className="text-base text-metal">Teléfono y WhatsApp</dt>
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
                <dt className="text-base text-metal">Correo</dt>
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
              <dt className="text-base text-metal">Horario</dt>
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
                    Llámanos o escríbenos por WhatsApp antes de venir y te
                    decimos cuándo estamos.
                  </span>
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <VisitPlanner
              label="Quiero ir a verlos"
              className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-lg bg-red px-6 font-semibold text-white transition-colors hover:bg-red-hi"
            />
            <ButtonLink
              href={directionsUrl}
              external
              variant="ghost"
              className="min-h-14"
              icon={<Pin className="size-5" />}
            >
              Cómo llegar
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
